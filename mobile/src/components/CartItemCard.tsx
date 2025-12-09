import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { CartItem } from '../types';
import { getImageUrl } from '../services/api';
import QuantitySelector from './QuantitySelector';

interface CartItemCardProps {
  item: CartItem;
  onQuantityChange: (id: number, qty: number) => void;
  onRemove: (id: number, name: string) => void;
}

const CartItemCard: React.FC<CartItemCardProps> = memo(({ item, onQuantityChange, onRemove }) => {
  const discountedPrice = item.product.Price * (1 - item.product.discount / 100);
  const itemTotal = discountedPrice * item.quantity;
  const imageUrl = item.product.image?.[0] ? getImageUrl(item.product.image[0].formats?.thumbnail?.url || item.product.image[0].url) : 'https://via.placeholder.com/80';

  return (
    <View style={styles.cartItem}>
      <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="cover" />

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.product.name}</Text>
        
        <View style={styles.priceContainer}>
          {item.product.discount > 0 ? (
            <>
              <Text style={styles.originalPrice}>${item.product.Price.toFixed(2)}</Text>
              <Text style={styles.discountedPrice}>${discountedPrice.toFixed(2)}</Text>
            </>
          ) : (
            <Text style={styles.price}>${item.product.Price.toFixed(2)}</Text>
          )}
        </View>

        <QuantitySelector
          quantity={item.quantity}
          maxStock={item.product.stock}
          onIncrease={() => onQuantityChange(item.product.id, item.quantity + 1)}
          onDecrease={() => onQuantityChange(item.product.id, item.quantity - 1)}
        />
      </View>

      <View style={styles.actionsContainer}>
        <Text style={styles.itemTotalText}>${itemTotal.toFixed(2)}</Text>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemove(item.product.id, item.product.name)}
        >
          <Text style={styles.removeButtonText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
    cartItem: {
      backgroundColor: 'white',
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
      flexDirection: 'row',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    productImage: {
      width: 80,
      height: 80,
      borderRadius: 8,
    },
    productInfo: {
      flex: 1,
      marginLeft: 12,
      justifyContent: 'space-between',
    },
    productName: {
      fontSize: 16,
      fontWeight: '600',
      color: '#1C1C1E',
    },
    priceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    price: {
      fontSize: 16,
      fontWeight: '700',
      color: '#333',
    },
    originalPrice: {
      fontSize: 14,
      textDecorationLine: 'line-through',
      color: '#8E8E93',
      marginRight: 8,
    },
    discountedPrice: {
      fontSize: 16,
      fontWeight: '700',
      color: '#D92626',
    },
    actionsContainer: {
      alignItems: 'flex-end',
      justifyContent: 'space-between',
    },
    itemTotalText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#1C1C1E',
    },
    removeButton: {
      padding: 4,
    },
    removeButtonText: {
      fontSize: 12,
      color: '#D92626',
      fontWeight: '500',
    },
});

export default CartItemCard;
