import React, { useState, useCallback } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { getImageUrl } from '../services/api';
import QuantitySelector from '../components/QuantitySelector';

const ProductDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { product } = route.params as { product: Product };
  const { addToCart } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();

  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const discountedPrice = product.Price * (1 - product.discount / 100);
  const finalPrice = discountedPrice * quantity;

  const handleAddToCart = useCallback(() => {
    addToCart(product, quantity);
    Alert.alert('Éxito', `${quantity} x ${product.name} añadido al carrito!`);
    navigation.goBack();
  }, [product, quantity, addToCart, navigation]);

  const handleFavoriteToggle = useCallback(() => {
    if (isFavorite(product.id)) {
      removeFromFavorites(product.id);
      Alert.alert('Eliminado', 'Producto eliminado de favoritos');
    } else {
      addToFavorites(product);
      Alert.alert('Añadido', 'Producto añadido a favoritos');
    }
  }, [isFavorite, product, addToFavorites, removeFromFavorites]);

  const increaseQuantity = useCallback(() => {
    if (quantity < product.stock) {
      setQuantity(q => q + 1);
    }
  }, [quantity, product.stock]);

  const decreaseQuantity = useCallback(() => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  }, [quantity]);

  const renderImageGallery = () => {
    const mainImageUrl = product.image?.[selectedImageIndex]
      ? getImageUrl(product.image[selectedImageIndex].url)
      : 'https://via.placeholder.com/300';

    return (
      <View style={styles.imageContainer}>
        <Image source={{ uri: mainImageUrl }} style={styles.mainImage} resizeMode="contain" />
        {product.image && product.image.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbnailContainer}>
            {product.image.map((img, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedImageIndex(index)}
                style={[styles.thumbnail, selectedImageIndex === index && styles.thumbnailSelected]}
              >
                <Image source={{ uri: getImageUrl(img.formats.thumbnail.url) }} style={styles.thumbnailImage} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    );
  };

  const renderProductHeader = () => (
    <>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.brand}>{product.brand?.name || 'Marca Desconocida'}</Text>
      <View style={styles.priceContainer}>
        {product.discount > 0 ? (
          <>
            <Text style={styles.originalPrice}>${product.Price.toFixed(2)}</Text>
            <Text style={styles.discountedPrice}>${discountedPrice.toFixed(2)}</Text>
            <Text style={styles.discountBadge}>-{product.discount}%</Text>
          </>
        ) : (
          <Text style={styles.price}>${product.Price.toFixed(2)}</Text>
        )}
      </View>
      <Text style={[styles.stock, product.stock < 10 && styles.lowStock, product.stock === 0 && styles.outOfStock]}>
        {product.stock > 10 ? `${product.stock} en stock` : product.stock > 0 ? `¡Solo quedan ${product.stock}!` : 'Agotado'}
      </Text>
    </>
  );

  const renderPurchaseSection = () => (
    <>
      <View style={styles.quantityContainer}>
        <Text style={styles.quantityLabel}>Cantidad:</Text>
        <QuantitySelector
          quantity={quantity}
          maxStock={product.stock}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
        />
      </View>
      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total:</Text>
        <Text style={styles.totalPrice}>${finalPrice.toFixed(2)}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, isFavorite(product.id) ? styles.favoriteButtonActive : styles.favoriteButton]}
          onPress={handleFavoriteToggle}
        >
          <Text style={[styles.buttonText, isFavorite(product.id) ? styles.favoriteButtonTextActive : styles.favoriteButtonText]}>
            {isFavorite(product.id) ? '❤️ En Favoritos' : '🤍 Añadir a Favoritos'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.cartButton, product.stock === 0 && styles.buttonDisabled]}
          onPress={handleAddToCart}
          disabled={product.stock === 0}
        >
          <Text style={[styles.buttonText, styles.cartButtonText, product.stock === 0 && styles.buttonTextDisabled]}>
            {product.stock === 0 ? 'Agotado' : `Añadir al Carrito`}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderProductDetails = () => (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Descripción</Text>
        <Text style={styles.description}>{product.description}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Especificaciones</Text>
        <View style={styles.specContainer}>
          <Text style={styles.specLabel}>Categoría:</Text>
          <Text style={styles.specValue}>{product.category?.name || 'N/A'}</Text>
        </View>
        {product.discount > 0 && (
          <View style={styles.specContainer}>
            <Text style={styles.specLabel}>Descuento:</Text>
            <Text style={styles.specValue}>{product.discount}% de descuento</Text>
          </View>
        )}
      </View>
    </>
  );

  return (
    <ScrollView style={styles.container}>
      {renderImageGallery()}
      <View style={styles.infoContainer}>
        {renderProductHeader()}
        {renderPurchaseSection()}
        {renderProductDetails()}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  imageContainer: {
    backgroundColor: 'white',
    paddingVertical: 10,
  },
  mainImage: {
    width: '100%',
    height: undefined, 
    aspectRatio: 1,
  },
  thumbnailContainer: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  thumbnail: {
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbnailSelected: {
    borderColor: '#007AFF',
  },
  thumbnailImage: {
    width: 60,
    height: 60,
    borderRadius: 6,
  },
  infoContainer: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  brand: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  originalPrice: {
    fontSize: 20,
    textDecorationLine: 'line-through',
    color: '#8E8E93',
    marginRight: 12,
  },
  discountedPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#D92626',
    marginRight: 12,
  },
  discountBadge: {
    backgroundColor: '#D92626',
    color: 'white',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  stock: {
    fontSize: 16,
    fontWeight: '500',
    color: '#28A745',
    marginBottom: 20,
  },
  lowStock: {
    color: '#FFC107',
  },
  outOfStock: {
    color: '#DC3545',
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginRight: 16,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFEFF4',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 32,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  favoriteButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  favoriteButtonActive: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF3B30',
  },
  favoriteButtonText: {
    color: '#1C1C1E',
  },
  favoriteButtonTextActive: {
    color: '#FF3B30',
  },
  cartButton: {
    backgroundColor: '#007AFF',
  },
  cartButtonText: {
    color: 'white',
  },
  buttonDisabled: {
    backgroundColor: '#C7C7CC',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextDisabled: {
    color: '#8E8E93',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    paddingBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#3C3C43',
    lineHeight: 24,
  },
  specContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  specLabel: {
    fontSize: 16,
    color: '#8E8E93',
  },
  specValue: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '500',
  },
});

export default ProductDetailScreen;