import React, { useContext, useState, useEffect } from 'react';
import {View,Text,Image,TouchableOpacity,Alert,StyleSheet,ScrollView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartContext } from '../context/CartContext';
import { COLORS, globalStyles } from '../styles/globalStyles';

const FAVORITES_KEY = '@foodie_favorites';

const DishDetailScreen = ({ route, navigation }) => {
  const { addToCart } = useContext(CartContext);
  const { dishId, dishName, dishPrice, dishImage, dishDescription, dishRating, dishCategory } = route.params;
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    checkIfFavorite();
  }, []);

  const checkIfFavorite = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const favorites = JSON.parse(stored);
        setIsFavorite(favorites.some(fav => fav.id === dishId));
      }
    } catch (error) {
      console.error('Error checking favorites:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      let favorites = stored ? JSON.parse(stored) : [];

      if (isFavorite) {
        favorites = favorites.filter(fav => fav.id !== dishId);
      } else {
        favorites.push({
          id: dishId,
          name: dishName,
          price: dishPrice,
          image: dishImage,
          description: dishDescription,
          rating: dishRating,
          category: dishCategory,
        });
      }

      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      setIsFavorite(!isFavorite);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }; 

  const handleAddToCart = () => {
    addToCart({
      id: dishId,         
      name: dishName,
      price: dishPrice,
      image: dishImage,
    });
    Alert.alert(
      '¡Agregado!',
      `${dishName} se agregó al carrito`,
      [
        { text: 'Seguir viendo', style: 'cancel' },
        { text: 'Ver carrito', onPress: () => navigation.navigate('CartTab') },
      ]
    );
  };

  return (
    <SafeAreaView style={globalStyles.safeArea} edges={['bottom']}>
      <ScrollView style={globalStyles.container}>
        <Image
          source={{ uri: dishImage || 'https://via.placeholder.com/400x250' }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <TouchableOpacity style={styles.favoriteButton} onPress={toggleFavorite}>
          <Text style={styles.favoriteIcon}>{isFavorite ? '♥' : '♡'}</Text>
        </TouchableOpacity>
        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.dishName}>{dishName || 'Plato no encontrado'}</Text>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingStar}>★</Text>
              <Text style={styles.ratingText}>{dishRating || '0.0'}</Text>
            </View>
          </View>

          <Text style={styles.category}>{dishCategory || 'Sin categoría'}</Text>

          <Text style={styles.price}>
            ${(dishPrice || 0).toLocaleString('es-CO')}
          </Text>

          <View style={globalStyles.divider} />

          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.description}>
            {dishDescription || 'Sin descripción disponible.'}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}
        >
          <Text style={styles.addToCartText}>🛒 Agregar al Carrito</Text>
          <Text style={styles.addToCartPrice}>
            ${(dishPrice || 0).toLocaleString('es-CO')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  heroImage: {
    width: '100%',
    height: 250,
    backgroundColor: COLORS.border,
  },
  favoriteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  favoriteIcon: {
    fontSize: 24,
    color: COLORS.error,
  },
  contentContainer: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dishName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  ratingStar: {
    fontSize: 16,
    color: COLORS.star,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
  },
  category: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 10,
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  bottomBar: {
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addToCartButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  addToCartPrice: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});

export default DishDetailScreen;
 