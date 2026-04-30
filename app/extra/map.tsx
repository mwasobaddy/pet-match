import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Place categories
const PLACE_CATEGORIES = [
  { id: 'park', name: 'Parks', icon: 'leaf', color: '#4CAF50' },
  { id: 'restaurant', name: 'Pet-Friendly Restaurants', icon: 'restaurant', color: '#FF9800' },
  { id: 'pet_store', name: 'Pet Stores', icon: 'cart', color: '#9C27B0' },
  { id: 'vet', name: 'Vets', icon: 'medkit', color: '#F44336' },
  { id: 'grooming', name: 'Grooming Salons', icon: 'cut', color: '#00BCD4' },
];

// Mock nearby places data
const MOCK_PLACES = [
  {
    id: '1',
    name: 'Bark Park Central',
    category: 'park',
    latitude: 37.7849,
    longitude: -122.4094,
    rating: 4.8,
    distance: 0.3,
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
    address: '123 Park Ave, San Francisco',
    phone: '+1 415-555-0101',
    hours: '6:00 AM - 10:00 PM',
    isOpen: true,
  },
  {
    id: '2',
    name: 'Paws & Claws Restaurant',
    category: 'restaurant',
    latitude: 37.7859,
    longitude: -122.4064,
    rating: 4.5,
    distance: 0.5,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
    address: '456 Main St, San Francisco',
    phone: '+1 415-555-0102',
    hours: '11:00 AM - 9:00 PM',
    isOpen: true,
  },
  {
    id: '3',
    name: 'Happy Tails Pet Store',
    category: 'pet_store',
    latitude: 37.7839,
    longitude: -122.4124,
    rating: 4.6,
    distance: 0.7,
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400',
    address: '789 Market St, San Francisco',
    phone: '+1 415-555-0103',
    hours: '9:00 AM - 8:00 PM',
    isOpen: true,
  },
  {
    id: '4',
    name: 'PetCare Veterinary',
    category: 'vet',
    latitude: 37.7869,
    longitude: -122.4044,
    rating: 4.9,
    distance: 0.9,
    image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=400',
    address: '321 Oak St, San Francisco',
    phone: '+1 415-555-0104',
    hours: '24/7',
    isOpen: true,
  },
  {
    id: '5',
    name: 'Grooming Palace',
    category: 'grooming',
    latitude: 37.7829,
    longitude: -122.4084,
    rating: 4.4,
    distance: 1.1,
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=400',
    address: '567 Pine St, San Francisco',
    phone: '+1 415-555-0105',
    hours: '10:00 AM - 6:00 PM',
    isOpen: false,
  },
  {
    id: '6',
    name: 'Golden Gate Dog Park',
    category: 'park',
    latitude: 37.7819,
    longitude: -122.4144,
    rating: 4.7,
    distance: 1.3,
    image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400',
    address: '890 Fulton St, San Francisco',
    phone: '+1 415-555-0106',
    hours: '5:00 AM - 11:00 PM',
    isOpen: true,
  },
];

// Distance filter options
const DISTANCE_OPTIONS = [1, 3, 5, 10, 25];

export default function MapScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  
  const [region, setRegion] = useState<Region>({
    latitude: 37.7849,
    longitude: -122.4094,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  });
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<typeof MOCK_PLACES[0] | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [maxDistance, setMaxDistance] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPlaces, setFilteredPlaces] = useState(MOCK_PLACES);
  
  // Apply filters
  useEffect(() => {
    let places = MOCK_PLACES;
    
    // Filter by category
    if (selectedCategory) {
      places = places.filter(p => p.category === selectedCategory);
    }
    
    // Filter by distance
    places = places.filter(p => p.distance <= maxDistance);
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      places = places.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.address.toLowerCase().includes(query)
      );
    }
    
    setFilteredPlaces(places);
  }, [selectedCategory, maxDistance, searchQuery]);
  
  const handleMarkerPress = (place: typeof MOCK_PLACES[0]) => {
    setSelectedPlace(place);
    mapRef.current?.animateToRegion({
      latitude: place.latitude,
      longitude: place.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }, 500);
  };
  
  const getCategoryColor = (categoryId: string) => {
    const category = PLACE_CATEGORIES.find(c => c.id === categoryId);
    return category?.color || '#999';
  };
  
  const getCategoryIcon = (categoryId: string) => {
    const category = PLACE_CATEGORIES.find(c => c.id === categoryId);
    return category?.icon || 'location';
  };
  
  const clearFilters = () => {
    setSelectedCategory(null);
    setMaxDistance(10);
    setSearchQuery('');
    setShowFilters(false);
  };
  
  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-2"
            >
              <Ionicons name="arrow-back" size={20} color="#333" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-gray-800">Map Exploration</Text>
          </View>
          <TouchableOpacity 
            className="flex-row items-center bg-gray-100 px-3 py-2 rounded-full"
            onPress={() => setShowFilters(true)}
          >
            <Ionicons name="options" size={18} color="#666" />
            <Text className="ml-2 text-gray-600">Filters</Text>
          </TouchableOpacity>
        </View>
        
        {/* Search Bar */}
        <View className="mt-3 flex-row items-center bg-gray-100 rounded-full px-4 py-2">
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            className="flex-1 ml-3 text-gray-700"
            placeholder="Search places..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Category Pills */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          className="mt-3"
        >
          <TouchableOpacity
            className={`px-4 py-2 rounded-full mr-2 ${
              selectedCategory === null ? 'bg-[#F59245]' : 'bg-gray-100'
            }`}
            onPress={() => setSelectedCategory(null)}
          >
            <Text className={
              selectedCategory === null ? 'text-white font-medium' : 'text-gray-600'
            }>
              All
            </Text>
          </TouchableOpacity>
          {PLACE_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              className={`px-4 py-2 rounded-full mr-2 flex-row items-center ${
                selectedCategory === cat.id ? 'bg-[#F59245]' : 'bg-gray-100'
              }`}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={16} 
                color={selectedCategory === cat.id ? 'white' : cat.color} 
              />
              <Text className={`ml-1 font-medium ${
                selectedCategory === cat.id ? 'text-white' : 'text-gray-700'
              }`}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      {/* Map */}
      <View className="flex-1">
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          region={region}
          onRegionChangeComplete={setRegion}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {filteredPlaces.map((place) => (
            <Marker
              key={place.id}
              coordinate={{
                latitude: place.latitude,
                longitude: place.longitude,
              }}
              onPress={() => handleMarkerPress(place)}
            >
              <View style={[
                styles.markerContainer,
                { backgroundColor: getCategoryColor(place.category) }
              ]}>
                <Ionicons 
                  name={getCategoryIcon(place.category) as any} 
                  size={16} 
                  color="white" 
                />
              </View>
            </Marker>
          ))}
        </MapView>
        
        {/* My Location Button */}
        <TouchableOpacity 
          style={styles.locationButton}
          onPress={() => {
            mapRef.current?.animateToRegion(region, 500);
          }}
        >
          <Ionicons name="locate" size={24} color="#F59245" />
        </TouchableOpacity>
        
        {/* Results Count */}
        <View style={styles.resultsBadge}>
          <Text style={styles.resultsText}>{filteredPlaces.length} places found</Text>
        </View>
      </View>
      
      {/* Place Details Modal */}
      <Modal
        visible={selectedPlace !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedPlace(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedPlace && (
              <>
                {/* Place Image */}
                <Image
                  source={{ uri: selectedPlace.image }}
                  style={styles.placeImage}
                  resizeMode="cover"
                />
                
                {/* Close Button */}
                <TouchableOpacity 
                  style={styles.closeModalButton}
                  onPress={() => setSelectedPlace(null)}
                >
                  <Ionicons name="close" size={24} color="white" />
                </TouchableOpacity>
                
                {/* Place Info */}
                <ScrollView className="p-4">
                  {/* Category Badge */}
                  <View 
                    className="self-start px-3 py-1 rounded-full mb-2"
                    style={{ backgroundColor: getCategoryColor(selectedPlace.category) + '20' }}
                  >
                    <Text style={{ color: getCategoryColor(selectedPlace.category) }}>
                      {PLACE_CATEGORIES.find(c => c.id === selectedPlace.category)?.name}
                    </Text>
                  </View>
                  
                  {/* Name & Rating */}
                  <View className="flex-row items-center justify-between">
                    <Text className="text-2xl font-bold text-gray-800">
                      {selectedPlace.name}
                    </Text>
                    <View className="flex-row items-center">
                      <Ionicons name="star" size={18} color="#FFD700" />
                      <Text className="ml-1 font-semibold text-gray-800">
                        {selectedPlace.rating}
                      </Text>
                    </View>
                  </View>
                  
                  {/* Distance & Status */}
                  <View className="flex-row items-center mt-2">
                    <Ionicons name="location" size={16} color="#666" />
                    <Text className="ml-1 text-gray-600">
                      {selectedPlace.distance} km away
                    </Text>
                    <View className={`ml-4 px-2 py-0.5 rounded-full ${
                      selectedPlace.isOpen ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <Text className={`text-sm font-medium ${
                        selectedPlace.isOpen ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {selectedPlace.isOpen ? 'Open' : 'Closed'}
                      </Text>
                    </View>
                  </View>
                  
                  {/* Address */}
                  <View className="flex-row items-center mt-4">
                    <Ionicons name="navigate" size={18} color="#666" />
                    <Text className="ml-2 text-gray-600 flex-1">
                      {selectedPlace.address}
                    </Text>
                  </View>
                  
                  {/* Phone */}
                  <View className="flex-row items-center mt-3">
                    <Ionicons name="call" size={18} color="#666" />
                    <Text className="ml-2 text-gray-600">
                      {selectedPlace.phone}
                    </Text>
                  </View>
                  
                  {/* Hours */}
                  <View className="flex-row items-center mt-3">
                    <Ionicons name="time" size={18} color="#666" />
                    <Text className="ml-2 text-gray-600">
                      {selectedPlace.hours}
                    </Text>
                  </View>
                  
                  {/* Action Buttons */}
                  <View className="flex-row mt-6 gap-3">
                    <TouchableOpacity 
                      className="flex-1 bg-[#F59245] py-3 rounded-xl flex-row items-center justify-center"
                      onPress={() => Alert.alert('Directions', 'Opening directions in maps...')}
                    >
                      <Ionicons name="navigate" size={20} color="white" />
                      <Text className="ml-2 text-white font-semibold">Directions</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      className="flex-1 bg-gray-100 py-3 rounded-xl flex-row items-center justify-center"
                      onPress={() => Alert.alert('Call', `Calling ${selectedPlace.name}...`)}
                    >
                      <Ionicons name="call" size={20} color="#666" />
                      <Text className="ml-2 text-gray-700 font-semibold">Call</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {/* Share Button */}
                  <TouchableOpacity 
                    className="mt-3 py-3 flex-row items-center justify-center"
                    onPress={() => Alert.alert('Share', 'Sharing place info...')}
                  >
                    <Ionicons name="share-outline" size={20} color="#666" />
                    <Text className="ml-2 text-gray-600">Share this place</Text>
                  </TouchableOpacity>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
      
      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.filtersModal}>
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-800">Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            {/* Distance Filter */}
            <Text className="text-lg font-semibold text-gray-800 mb-3">Distance</Text>
            <Text className="text-gray-600 mb-2">Within {maxDistance} km</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              {DISTANCE_OPTIONS.map((dist) => (
                <TouchableOpacity
                  key={dist}
                  className={`px-4 py-2 rounded-full ${
                    maxDistance === dist ? 'bg-[#F59245]' : 'bg-gray-100'
                  }`}
                  onPress={() => setMaxDistance(dist)}
                >
                  <Text className={
                    maxDistance === dist ? 'text-white font-medium' : 'text-gray-700'
                  }>
                    {dist} km
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Category Filter */}
            <Text className="text-lg font-semibold text-gray-800 mb-3">Categories</Text>
            <View className="flex-row flex-wrap gap-2 mb-6">
              <TouchableOpacity
                className={`px-4 py-2 rounded-full ${
                  selectedCategory === null ? 'bg-[#F59245]' : 'bg-gray-100'
                }`}
                onPress={() => setSelectedCategory(null)}
              >
                <Text className={selectedCategory === null ? 'text-white' : 'text-gray-700'}>
                  All
                </Text>
              </TouchableOpacity>
              {PLACE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  className={`px-4 py-2 rounded-full flex-row items-center ${
                    selectedCategory === cat.id ? 'bg-[#F59245]' : 'bg-gray-100'
                  }`}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Ionicons 
                    name={cat.icon as any} 
                    size={14} 
                    color={selectedCategory === cat.id ? 'white' : cat.color} 
                  />
                  <Text className={`ml-1 ${
                    selectedCategory === cat.id ? 'text-white' : 'text-gray-700'
                  }`}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity 
                className="flex-1 bg-gray-100 py-3 rounded-xl"
                onPress={clearFilters}
              >
                <Text className="text-center text-gray-700 font-semibold">Clear All</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className="flex-1 bg-[#F59245] py-3 rounded-xl"
                onPress={() => setShowFilters(false)}
              >
                <Text className="text-center text-white font-semibold">Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  markerContainer: {
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  locationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  resultsBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  closeModalButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  placeImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  filtersModal: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
});