import React, { useState, useEffect } from 'react';
import { MapPin, Search, Clock, Star, Navigation, Wine, Heart, X, Crosshair } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet'; // <-- Added Polyline
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { venuesAPI } from '../api';
import PriceLevel from '../components/common/PriceLevel';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

// FIX FOR LEAFLET ICONS IN REACT/VITE
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom icon for the user's location (Blue)
const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Custom icon for the bars (Gold/Amber)
const barIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Helper Function: Calculate Distance in Kilometers (Haversine Formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; 
};

// Component to dynamically recenter map
const MapRecenter = ({ venues, userLocation, selectedVenue }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedVenue) {
      // If a venue is clicked, center on it but leave room for the modal
      map.flyTo([selectedVenue.lat, selectedVenue.long], 14, { animate: true, duration: 1.5 });
    } else if (userLocation) {
      map.flyTo(userLocation, 14);
    } else if (venues.length > 0) {
      map.flyTo([venues[0].lat, venues[0].long], 13);
    }
  }, [venues, userLocation, selectedVenue, map]);
  return null;
};

const MapExplorer = ({ onLoginReq, onCheckIn }) => {
  const [activeCity, setActiveCity] = useState("Nairobi");
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [userLocation, setUserLocation] = useState(null);
  const [routeCoords, setRouteCoords] = useState(null); // <-- State for our drawn route

  const loadVenues = async () => {
    try {
      setLoading(true);
      const response = await venuesAPI.getAll({ city: activeCity });
      setVenues(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load venues');
      console.error('Venues load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVenues();
  }, [activeCity]);

  // NEW: Fetch Route from OSRM when a venue is selected AND we have the user's location
  useEffect(() => {
    if (selectedVenue && userLocation) {
      const fetchRoute = async () => {
        try {
          // OSRM requires format: longitude,latitude
          const url = `https://router.project-osrm.org/route/v1/driving/${userLocation[1]},${userLocation[0]};${selectedVenue.long},${selectedVenue.lat}?overview=full&geometries=geojson`;
          const res = await fetch(url);
          const data = await res.json();
          
          if (data.routes && data.routes.length > 0) {
            // Convert GeoJSON [lon, lat] back to Leaflet [lat, lon]
            const coordinates = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
            setRouteCoords(coordinates);
          }
        } catch (err) {
          console.error("Could not fetch route:", err);
        }
      };
      fetchRoute();
    } else {
      setRouteCoords(null); // Clear route if modal is closed
    }
  }, [selectedVenue, userLocation]);

  const locateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (err) => {
          console.error("Could not get location:", err);
          alert("Please allow location access to find bars and get directions.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const processedVenues = venues
    .filter(venue =>
      venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      venue.area.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map(venue => {
      if (userLocation) {
        const distance = calculateDistance(userLocation[0], userLocation[1], venue.lat, venue.long);
        return { ...venue, distance };
      }
      return venue;
    })
    .sort((a, b) => {
      if (userLocation && a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }
      return 0;
    });

  const handleCheckIn = async (venueId) => {
    try {
      await venuesAPI.checkIn(venueId);
      if (onCheckIn) onCheckIn();
      alert(`Checked in at ${selectedVenue?.name}!`);
    } catch (err) {
      console.error('Check-in failed:', err);
      alert('Check-in failed. Please try again.');
    }
  };

  // NEW: Function to open Google Maps for turn-by-turn driving
  const handleOpenDirections = () => {
    if (!selectedVenue) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedVenue.lat},${selectedVenue.long}`;
    window.open(url, '_blank');
  };

  if (loading && venues.length === 0) {
    return (
      <div className="h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size={48} className="text-amber-500 mx-auto mb-4" />
          <p className="text-slate-400">Loading map...</p>
        </div>
      </div>
    );
  }

  const defaultCenter = [-1.2921, 36.8219]; 

  return (
    <div className="relative h-screen w-full bg-[#1e293b] overflow-hidden flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 md:px-6 py-4 pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/50 rounded-full px-4 py-2 flex items-center space-x-2 pointer-events-auto shadow-xl">
          <Wine className="text-amber-500" size={20} />
          <span className="font-bold text-white tracking-tight hidden sm:inline">CocktailKe</span>
        </div>

        <div className="pointer-events-auto flex space-x-3">
          <button onClick={onLoginReq} className="bg-slate-900/90 backdrop-blur-md border border-slate-700 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-slate-800 hover:border-amber-500/50 transition-all shadow-xl">
            Sign In
          </button>
        </div>
      </nav>
      
      {/* Search Bar & Locate Me Button */}
      <div className={`absolute z-30 transition-all duration-300 pointer-events-none w-full flex justify-center ${isSearchFocused ? 'top-20 px-4' : 'top-24 left-0 right-0 px-4 md:px-0 md:left-6 md:right-auto md:w-96'}`}>
        <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-2xl p-2 shadow-2xl pointer-events-auto transition-all">
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
              <input 
                type="text" 
                placeholder={`Search bars in ${activeCity}...`}
                value={searchTerm}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-3 pl-10 text-white focus:outline-none focus:border-amber-500 text-sm transition-colors"
              />
            </div>
            
            <button 
              onClick={locateUser}
              className={`border p-3 rounded-xl transition-colors flex-shrink-0 ${
                userLocation 
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-500' 
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400 hover:text-amber-500'
              }`}
              title="Find bars near me"
            >
              <Crosshair size={20} />
            </button>
          </div>
            
          {/* Search Results Dropdown */}
          {(searchTerm || isSearchFocused) && (
            <div className="mt-2 max-h-[50vh] overflow-y-auto space-y-1 custom-scrollbar px-1">
              {processedVenues.length > 0 ? processedVenues.map(venue => (
                <div 
                  key={venue.id} 
                  onClick={() => setSelectedVenue(venue)}
                  className="flex items-center gap-3 p-2 hover:bg-slate-800 rounded-lg cursor-pointer transition group"
                >
                  <img 
                    src={venue.image || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=400"} 
                    className="w-10 h-10 rounded-lg object-cover" 
                    alt={venue.name}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-white text-sm truncate">{venue.name}</h4>
                      {venue.happy_hour_data?.is_active_now && (
                        <span className="text-[10px] bg-amber-500 text-black px-1.5 py-0.5 rounded font-bold">LIVE HH</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {venue.area}
                      {venue.distance !== undefined && (
                        <span className="text-amber-500 ml-1 font-medium">
                          • {venue.distance.toFixed(1)} km away
                        </span>
                      )}
                    </p>
                    <div className="flex items-center mt-1">
                      <Star size={12} className="fill-amber-500 text-amber-500 mr-1" />
                      <span className="text-xs text-amber-500">{venue.rating}</span>
                      <span className="text-xs text-slate-500 mx-2">•</span>
                      <PriceLevel level={venue.price} />
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-4 text-center text-slate-500 text-xs">No venues found matching "{searchTerm}"</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ACTUAL REAL MAP LAYER - LIGHT MODE */}
      <div className="absolute inset-0 z-0">
        <MapContainer 
          center={defaultCenter} 
          zoom={13} 
          style={{ height: '100vh', width: '100vw', background: '#f8fafc' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          
          <MapRecenter venues={venues} userLocation={userLocation} selectedVenue={selectedVenue} />

          {/* Draw Route Line if we have coordinates */}
          {routeCoords && (
            <Polyline 
              positions={routeCoords} 
              color="#f59e0b" // Amber-500 color
              weight={5} 
              opacity={0.8}
              dashArray="10, 10" // Makes it a dashed line like a GPS
            />
          )}

          {/* Plotting the Bars */}
          {processedVenues.map(venue => (
            <Marker 
              key={venue.id} 
              position={[venue.lat, venue.long]}
              icon={barIcon}
              eventHandlers={{
                click: () => setSelectedVenue(venue),
              }}
            >
              <Popup className="bg-slate-900 border-slate-800 text-white rounded-lg">
                <div className="text-center font-bold text-slate-800">{venue.name}</div>
                <div className="text-xs text-slate-500 text-center">
                  {venue.area}
                  {venue.distance !== undefined && ` • ${venue.distance.toFixed(1)} km`}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Plotting the User's Location */}
          {userLocation && (
            <Marker position={userLocation} icon={userIcon}>
              <Popup>
                <div className="text-center font-bold text-slate-800">You are here!</div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* City Selector */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2 p-1 bg-slate-900/90 backdrop-blur-md rounded-full border border-slate-700 shadow-xl overflow-x-auto max-w-[90vw]">
         {["Nairobi", "Mombasa", "Kisumu", "Nakuru"].map(city => (
           <button 
            key={city}
            onClick={() => {
              setActiveCity(city);
              setSelectedVenue(null);
              setUserLocation(null); 
              setRouteCoords(null);
            }}
            className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex-shrink-0 ${
              activeCity === city ? 'bg-amber-500 text-black shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
           >
             {city}
           </button>
         ))}
      </div>

      {/* Venue Detail Modal */}
      {selectedVenue && (
        <>
          <div className="md:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-sm" onClick={() => setSelectedVenue(null)} />
          
          <div className={`
            fixed z-40 bg-slate-900 shadow-2xl transition-all duration-500 ease-out
            md:absolute md:right-0 md:top-0 md:bottom-0 md:w-[400px] md:border-l md:border-slate-800
            bottom-0 left-0 right-0 rounded-t-3xl md:rounded-none max-h-[85vh] md:max-h-none overflow-y-auto
            animate-in slide-in-from-bottom md:slide-in-from-right
          `}>
             <div className="relative h-64 md:h-56">
               <img 
                 src={selectedVenue.cover_image_url || selectedVenue.image || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=600"} 
                 className="w-full h-full object-cover" 
                 alt={selectedVenue.name}
               />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent"></div>
               <button 
                 onClick={() => setSelectedVenue(null)} 
                 className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white hover:bg-white/20 transition backdrop-blur-md border border-white/10"
               >
                 <X size={20} />
               </button>
               <div className="absolute bottom-6 left-6 right-6">
                  <h2 className="text-3xl font-bold text-white leading-tight mb-1">{selectedVenue.name}</h2>
                  <p className="text-slate-300 flex items-center text-sm">
                    <MapPin size={14} className="mr-1 text-amber-500"/> 
                    {selectedVenue.area}, {selectedVenue.city}
                    {selectedVenue.distance !== undefined && ` • ${selectedVenue.distance.toFixed(1)} km away`}
                  </p>
               </div>
             </div>
             
             <div className="p-6 space-y-6 pb-12">
                {/* Stats Row */}
                <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-xl border border-slate-800">
                    <div className="text-center">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Rating</p>
                        <div className="flex items-center justify-center text-amber-500 font-bold mt-1">
                            {selectedVenue.rating} <Star size={12} className="ml-1 fill-current"/>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-slate-700"></div>
                    <div className="text-center">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Price</p>
                        <div className="mt-1"><PriceLevel level={selectedVenue.price} /></div>
                    </div>
                    <div className="w-px h-8 bg-slate-700"></div>
                     <div className="text-center">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest">Crowd</p>
                        <span className="text-sm font-bold text-green-400 mt-1 block">{selectedVenue.busy_status || "Quiet"}</span>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3">
                   {/* NEW: Updated Directions Button */}
                   <button 
                      onClick={handleOpenDirections}
                      className="bg-amber-500 hover:bg-amber-400 text-black py-3.5 rounded-xl font-bold flex justify-center items-center transition-colors"
                   >
                      <Navigation size={18} className="mr-2"/> Directions
                   </button>
                   <button 
                     onClick={() => handleCheckIn(selectedVenue.id)}
                     className="bg-slate-800 hover:bg-slate-700 text-white py-3.5 rounded-xl font-bold flex justify-center items-center border border-slate-700 transition-colors"
                   >
                      <Heart size={18} className="mr-2"/> Check In
                   </button>
                </div>

                {/* Happy Hour Card */}
                {selectedVenue.happy_hour_data && (
                  <div className={`p-5 rounded-xl border relative overflow-hidden ${
                    selectedVenue.happy_hour_data.is_active_now 
                    ? 'bg-gradient-to-br from-amber-900/40 to-slate-900 border-amber-500/50' 
                    : 'bg-slate-800 border-slate-700'
                  }`}>
                    {selectedVenue.happy_hour_data.is_active_now && (
                      <div className="absolute top-0 right-0 bg-amber-500 text-[10px] font-bold px-2 py-1 text-black rounded-bl-lg">
                        LIVE NOW
                      </div>
                    )}
                    <div className="flex items-center mb-3">
                      <Clock size={18} className={selectedVenue.happy_hour_data.is_active_now ? "text-amber-400" : "text-slate-400"} />
                      <h3 className="ml-2 font-bold text-white">Happy Hour</h3>
                    </div>
                    <p className="text-slate-300 text-sm mb-1 font-mono">
                      {selectedVenue.happy_hour_data.days?.join(', ')} • {selectedVenue.happy_hour_data.start_time} - {selectedVenue.happy_hour_data.end_time}
                    </p>
                    <p className="text-amber-200 font-medium italic">"{selectedVenue.happy_hour_data.description}"</p>
                  </div>
                )}

                {/* Description */}
                {selectedVenue.description && (
                  <div>
                    <h3 className="font-bold text-white mb-2 text-sm uppercase tracking-wide text-slate-400">About</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{selectedVenue.description}</p>
                  </div>
                )}

                {/* Menu Preview */}
                <div>
                  <h3 className="font-bold text-white mb-3 text-sm uppercase tracking-wide text-slate-400">Popular Drinks</h3>
                  <div className="space-y-3">
                     {selectedVenue.menu_items?.slice(0, 5).map(item => (
                       <div key={item.id} className="flex justify-between text-sm border-b border-slate-800 pb-3 last:border-0 items-center">
                          <div>
                            <span className="text-slate-200 font-medium block">{item.name}</span>
                            {item.description && (
                              <span className="text-slate-500 text-xs block mt-1">{item.description}</span>
                            )}
                          </div>
                          <span className="text-amber-500 font-mono bg-amber-500/10 px-2 py-1 rounded text-xs">
                            KES {item.price}
                          </span>
                       </div>
                     ))}
                     {(!selectedVenue.menu_items || selectedVenue.menu_items.length === 0) && (
                       <p className="text-xs text-slate-500 italic">Menu not available online yet.</p>
                     )}
                  </div>
                </div>
             </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MapExplorer;