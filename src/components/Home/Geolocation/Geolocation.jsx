import React, { useEffect, useState, useRef } from 'react'
import L from 'leaflet';
import useGeolocation from '../../../hooks/useGeolocation';
import 'leaflet/dist/leaflet.css';

function Geolocation() {
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const [currentPosition, setCurrentPosition] = useState(null);
    const location = useGeolocation();

    useEffect(() => {
        // Initialize map only once
        if (!mapRef.current) {
            const map = L.map('map').setView([0, 0], 2);

            // Add OpenStreetMap tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19
            }).addTo(map);

            mapRef.current = map;
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        // Update map when location is available
        if (location.latitude && location.longitude && mapRef.current) {
            const position = [location.latitude, location.longitude];
            setCurrentPosition(position);

            // Center map on user location
            mapRef.current.setView(position, 16);

            // Remove previous marker if exists
            if (markerRef.current) {
                markerRef.current.remove();
            }

            // Fix for default marker icon
            const defaultIcon = L.icon({
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });

            // Add marker at current location
            markerRef.current = L.marker(position, { icon: defaultIcon })
                .addTo(mapRef.current)
                .bindPopup('You are here!')
                .openPopup();
        }
    }, [location.latitude, location.longitude]);

    const handleSignIn = () => {
        if (currentPosition) {
            const [latitude, longitude] = currentPosition;
            console.log('Sign In Location:', {
                latitude,
                longitude,
                accuracy: location.accuracy
            });
            // TODO: Send to backend
            alert(`Signed in at:\nLatitude: ${latitude}\nLongitude: ${longitude}`);
        } else {
            alert('Location not available yet. Please wait...');
        }
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
            <div id="map" style={{ width: '100%', height: '100%' }}></div>

            {location.loading && (
                <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'white',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    zIndex: 1000
                }}>
                    Getting your location...
                </div>
            )}

            {location.error && (
                <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: '#ff4444',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    zIndex: 1000
                }}>
                    Error: {location.error}
                </div>
            )}

            {currentPosition && (
                <button
                    onClick={handleSignIn}
                    style={{
                        position: 'absolute',
                        bottom: '30px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        padding: '15px 30px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                        zIndex: 1000,
                        transition: 'background 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#45a049'}
                    onMouseOut={(e) => e.target.style.background = '#4CAF50'}
                >
                    Sign In at Current Location
                </button>
            )}
        </div>
    )
}

export default Geolocation