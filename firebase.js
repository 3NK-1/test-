import { initializeApp } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-app.js";
import { 
    getDatabase, 
    ref, 
    push, 
    set,
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.1.0/firebase-database.js";

// Replace with your Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyYOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project.firebaseio.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Function to create a new order
async function createOrder(orderData) {
    try {
        const ordersRef = ref(database, 'orders');
        const newOrderRef = push(ordersRef);
        
        const orderWithTimestamps = {
            ...orderData,
            status: 'preparing',
            statusTimestamps: {
                received: serverTimestamp(),
                preparing: null,
                onTheWay: null,
                delivered: null
            },
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        await set(newOrderRef, orderWithTimestamps);
        return newOrderRef.key;
        
    } catch (error) {
        console.error("Error creating order:", error);
        throw new Error("Failed to create order");
    }
}

export { createOrder };