import React, { useState, useEffect, useCallback } from 'react';
import {View,Text,TextInput,TouchableOpacity,Alert,StyleSheet,ScrollView,Image,Switch} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, globalStyles } from '../styles/globalStyles';

const STORAGE_KEY = '@foodie_user_profile';
const FAVORITES_KEY = '@foodie_favorites';
const DARK_MODE_KEY = '@foodie_dark_mode';

// Paleta de colores oscuros
const DARK_COLORS = {
  background: '#1A1A2E',
  surface: '#25253A',
  textPrimary: '#F5F5F5',
  textSecondary: '#A0A0B0',
  border: '#3A3A50',
  inputBg: '#2D2D44',
  disabledBg: '#2A2A3E',
};

const ProfileScreen = () => {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadProfile();
    loadDarkMode();
  }, []);

  const loadDarkMode = async () => {
    try {
      const stored = await AsyncStorage.getItem(DARK_MODE_KEY);
      if (stored !== null) {
        setIsDarkMode(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading dark mode:', error);
    }
  };

  const toggleDarkMode = async (value) => {
    try {
      setIsDarkMode(value);
      await AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving dark mode:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      } else {
        setFavorites([]);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const removeFavorite = async (dishId) => {
    try {
      const updatedFavorites = favorites.filter(fav => fav.id !== dishId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      setFavorites(updatedFavorites);
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const profile = JSON.parse(stored);  
        setUserName(profile.name || '');
        setUserEmail(profile.email || '');
        setUserPhone(profile.phone || '');
        setUserAddress(profile.address || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    try {
      const profile = {
        name: userName,
        email: userEmail,
        phone: userPhone,
        address: userAddress,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setIsEditing(false);
      Alert.alert('¡Guardado!', 'Tu perfil ha sido actualizado.');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'No se pudo guardar el perfil.');
    }
  };

  const clearProfile = async () => {
    Alert.alert(
      'Borrar perfil',
      '¿Estás seguro de que deseas borrar toda tu información?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setUserName('');
            setUserEmail('');
            setUserPhone('');
            setUserAddress('');
            setIsEditing(false);
            Alert.alert('Perfil borrado', 'Tu información ha sido eliminada.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[globalStyles.safeArea, isDarkMode && { backgroundColor: DARK_COLORS.background }]}>
      <ScrollView style={[globalStyles.container, isDarkMode && { backgroundColor: DARK_COLORS.background }]}>
        <View style={styles.header}>
          <Text style={[globalStyles.title, isDarkMode && { color: DARK_COLORS.textPrimary }]}>Mi Perfil 👤</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Toggle Modo Oscuro */}
          <View style={[styles.darkModeContainer, isDarkMode && { backgroundColor: DARK_COLORS.surface, borderColor: DARK_COLORS.border }]}>
            <View>
              <Text style={[styles.darkModeLabel, isDarkMode && { color: DARK_COLORS.textPrimary }]}>
                🌙 Modo Oscuro
              </Text>
              <Text style={[styles.darkModeHint, isDarkMode && { color: DARK_COLORS.textSecondary }]}>
                {isDarkMode ? 'Activado' : 'Desactivado'}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#E5E7EB', true: COLORS.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userName ? userName.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <Text style={[styles.avatarName, isDarkMode && { color: DARK_COLORS.textPrimary }]}>
              {userName || 'Sin nombre'}
            </Text>
          </View>

          <View style={[globalStyles.divider, isDarkMode && { backgroundColor: DARK_COLORS.border }]} />

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, isDarkMode && { color: DARK_COLORS.textSecondary }]}>Nombre completo</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldDisabled, isDarkMode && { backgroundColor: DARK_COLORS.inputBg, borderColor: DARK_COLORS.border, color: DARK_COLORS.textPrimary }, !isEditing && isDarkMode && { backgroundColor: DARK_COLORS.disabledBg }]}
              value={userName}
              onChangeText={setUserName}
              placeholder="Tu nombre"
              placeholderTextColor={isDarkMode ? DARK_COLORS.textSecondary : COLORS.disabled}
              editable={isEditing}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, isDarkMode && { color: DARK_COLORS.textSecondary }]}>Correo electrónico</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldDisabled, isDarkMode && { backgroundColor: DARK_COLORS.inputBg, borderColor: DARK_COLORS.border, color: DARK_COLORS.textPrimary }, !isEditing && isDarkMode && { backgroundColor: DARK_COLORS.disabledBg }]}
              value={userEmail}
              onChangeText={setUserEmail}
              placeholder="correo@ejemplo.com"
              placeholderTextColor={isDarkMode ? DARK_COLORS.textSecondary : COLORS.disabled}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={isEditing}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, isDarkMode && { color: DARK_COLORS.textSecondary }]}>Teléfono</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldDisabled, isDarkMode && { backgroundColor: DARK_COLORS.inputBg, borderColor: DARK_COLORS.border, color: DARK_COLORS.textPrimary }, !isEditing && isDarkMode && { backgroundColor: DARK_COLORS.disabledBg }]}
              value={userPhone}
              onChangeText={setUserPhone}
              placeholder="300 123 4567"
              placeholderTextColor={isDarkMode ? DARK_COLORS.textSecondary : COLORS.disabled}
              keyboardType="phone-pad"
              editable={isEditing}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, isDarkMode && { color: DARK_COLORS.textSecondary }]}>Dirección de entrega</Text>
            <TextInput
              style={[styles.fieldInput, styles.fieldMultiline, !isEditing && styles.fieldDisabled, isDarkMode && { backgroundColor: DARK_COLORS.inputBg, borderColor: DARK_COLORS.border, color: DARK_COLORS.textPrimary }, !isEditing && isDarkMode && { backgroundColor: DARK_COLORS.disabledBg }]}
              value={userAddress}
              onChangeText={setUserAddress}
              placeholder="Calle, número, barrio, ciudad"
              placeholderTextColor={isDarkMode ? DARK_COLORS.textSecondary : COLORS.disabled}
              multiline
              numberOfLines={3}
              editable={isEditing}
            />
          </View>

          <View style={styles.buttonContainer}>
            {isEditing ? (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveButton]}
                  onPress={saveProfile}
                >
                  <Text style={styles.saveButtonText}>💾 Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => {
                    setIsEditing(false);
                    loadProfile(); 
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => setIsEditing(true)}
              >
                <Text style={styles.editButtonText}>✏️ Editar Perfil</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={[globalStyles.divider, isDarkMode && { backgroundColor: DARK_COLORS.border }]} />

          <TouchableOpacity
            style={styles.dangerButton}
            onPress={clearProfile}
          >
            <Text style={styles.dangerButtonText}>🗑️ Borrar datos del perfil</Text>
          </TouchableOpacity>

          <View style={[globalStyles.divider, isDarkMode && { backgroundColor: DARK_COLORS.border }]} />

          {/* Sección de Favoritos */}
          <View style={styles.favoritesSection}>
            <Text style={[styles.favoritesTitle, isDarkMode && { color: DARK_COLORS.textPrimary }]}>❤️ Mis Favoritos</Text>
            {favorites.length === 0 ? (
              <Text style={[styles.noFavoritesText, isDarkMode && { color: DARK_COLORS.textSecondary }]}>No tienes platos favoritos aún</Text>
            ) : (
              favorites.map((dish) => (
                <View key={dish.id} style={[styles.favoriteItem, isDarkMode && { backgroundColor: DARK_COLORS.surface, borderColor: DARK_COLORS.border }]}>
                  <Image
                    source={{ uri: dish.image }}
                    style={styles.favoriteImage}
                    resizeMode="cover"
                  />
                  <View style={styles.favoriteInfo}>
                    <Text style={[styles.favoriteName, isDarkMode && { color: DARK_COLORS.textPrimary }]}>{dish.name}</Text>
                    <Text style={styles.favoritePrice}>
                      ${dish.price.toLocaleString('es-CO')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => {
                      Alert.alert(
                        'Quitar de favoritos',
                        `¿Deseas quitar ${dish.name} de tus favoritos?`,
                        [
                          { text: 'Cancelar', style: 'cancel' },
                          { text: 'Quitar', style: 'destructive', onPress: () => removeFavorite(dish.id) },
                        ]
                      );
                    }}
                  >
                    <Text style={styles.removeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  darkModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  darkModeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  darkModeHint: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatarName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  fieldMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  fieldDisabled: {
    backgroundColor: '#F3F4F6',
    color: COLORS.textSecondary,
  },
  buttonContainer: {
    marginTop: 8,
    gap: 10,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.secondary,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  dangerButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: COLORS.error,
    fontSize: 15,
    fontWeight: '600',
  },
  favoritesSection: {
    marginTop: 8,
  },
  favoritesTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  noFavoritesText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  favoriteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  favoriteImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  favoriteInfo: {
    flex: 1,
    marginLeft: 12,
  },
  favoriteName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  favoritePrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '700',
  },
  debugBox: {
    marginTop: 20,
    padding: 14,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderStyle: 'dashed',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#3B82F6',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
});

export default ProfileScreen;
 