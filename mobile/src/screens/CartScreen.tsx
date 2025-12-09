import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { ordersAPI } from '../services/api';
import CartItemCard from '../components/CartItemCard';

const CartScreen: React.FC = () => {
  const navigation = useNavigation();
  const { cart, updateQuantity, removeFromCart, getTotal, clearCart } = useCart();
  const { user } = useAuth();

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId, cart.find(item => item.product.id === productId)?.product.name || 'item');
    } else {
      updateQuantity(productId, newQuantity);
    }
  };

  const handleRemoveItem = (productId: number, productName: string) => {
    Alert.alert(
      'Eliminar Producto',
      `¿Estás seguro de que quieres eliminar ${productName} de tu carrito?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => removeFromCart(productId) },
      ]
    );
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Carrito Vacío', 'Por favor, añade productos a tu carrito antes de procesar la compra.');
      return;
    }

    if (!user) {
      Alert.alert('Autenticación Requerida', 'Por favor, inicia sesión para continuar con tu pedido.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar Sesión', onPress: () => navigation.navigate('Login' as never) }
      ]);
      return;
    }

    Alert.alert(
      'Confirmar Pedido',
      `Estás a punto de realizar un pedido por un total de ${getTotal().toFixed(2)}. ¿Quieres continuar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Realizar Pedido',
          onPress: async () => {
            try {
              await ordersAPI.createOrder({
                items: cart.map((item) => ({
                  product: item.product.id,
                  quantity: item.quantity
                })),
                total: getTotal()
              });

              clearCart();
              Alert.alert('¡Pedido Exitoso!', 'Tu pedido se ha realizado con éxito.', [
                { text: 'OK', onPress: () => navigation.navigate('HomeTab' as never) }
              ]);
            } catch (error: any) {
              Alert.alert('Pedido Fallido', error.response?.data?.error?.message || 'Hubo un problema al realizar tu pedido. Por favor, inténtalo de nuevo.');
            }
          }
        }
      ]
    );
  };
  
  const handleClearCart = () => {
    Alert.alert('Vaciar Carrito', '¿Estás seguro de que quieres eliminar todos los productos de tu carrito?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Vaciar Todo', style: 'destructive', onPress: clearCart }
    ]);
  }

  if (cart.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Tu Carrito está Vacío</Text>
        <Text style={styles.emptySubtitle}>Parece que aún no has añadido nada a tu carrito.</Text>
        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => navigation.navigate('HomeTab' as never)}
        >
          <Text style={styles.shopButtonText}>Empezar a Comprar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Mi Carrito</Text>

      <FlatList
        data={cart}
        renderItem={({item}) => <CartItemCard item={item} onQuantityChange={handleQuantityChange} onRemove={handleRemoveItem} />}
        keyExtractor={(item) => item.product.id.toString()}
        contentContainerStyle={styles.cartList}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total ({cart.length} productos):</Text>
          <Text style={styles.totalAmount}>${getTotal().toFixed(2)}</Text>
        </View>

        <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
          <Text style={styles.checkoutButtonText}>Proceder a la Compra</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.clearButton} onPress={handleClearCart}>
          <Text style={styles.clearButtonText}>Vaciar Carrito</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    padding: 20,
    paddingBottom: 10,
  },
  cartList: {
    paddingHorizontal: 20,
  },
  footer: {
    backgroundColor: 'white',
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    color: '#8E8E93',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  checkoutButton: {
    backgroundColor: '#28A745',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  checkoutButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  clearButton: {
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    color: '#D92626',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F9F9F9',
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 32,
    textAlign: 'center',
  },
  shopButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  shopButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});

export default CartScreen;