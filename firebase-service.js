// ═══════════════════════════════════════════════════════════
// FIREBASE SERVICE — Database Operations
// ═══════════════════════════════════════════════════════════

import {
  db, storage,
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp,
  ref, uploadBytes, getDownloadURL, deleteObject
} from './firebase-config.js';

// ═══════════════════════════════════════════════════════════
// PROFILE OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function getProfile() {
  try {
    const docRef = doc(db, 'profile', 'main');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting profile:', error);
    return null;
  }
}

export async function saveProfile(profileData) {
  try {
    const docRef = doc(db, 'profile', 'main');
    await setDoc(docRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    });
    console.log('✅ Profile saved to Firestore');
    return true;
  } catch (error) {
    console.error('Error saving profile:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// PROJECTS OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function getProjects() {
  try {
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting projects:', error);
    return [];
  }
}

export async function addProject(projectData) {
  try {
    const docRef = await addDoc(collection(db, 'projects'), {
      ...projectData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log('✅ Project added:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error adding project:', error);
    return null;
  }
}

export async function updateProject(projectId, projectData) {
  try {
    const docRef = doc(db, 'projects', projectId);
    await updateDoc(docRef, {
      ...projectData,
      updatedAt: serverTimestamp()
    });
    console.log('✅ Project updated');
    return true;
  } catch (error) {
    console.error('Error updating project:', error);
    return false;
  }
}

export async function deleteProject(projectId) {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
    console.log('✅ Project deleted');
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// BLOG OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function getBlogPosts() {
  try {
    const q = query(collection(db, 'blog'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting blog:', error);
    return [];
  }
}

export async function addBlogPost(postData) {
  try {
    const docRef = await addDoc(collection(db, 'blog'), {
      ...postData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding blog post:', error);
    return null;
  }
}

export async function updateBlogPost(postId, postData) {
  try {
    await updateDoc(doc(db, 'blog', postId), {
      ...postData,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error updating blog:', error);
    return false;
  }
}

export async function deleteBlogPost(postId) {
  try {
    await deleteDoc(doc(db, 'blog', postId));
    return true;
  } catch (error) {
    console.error('Error deleting blog:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// CONTACT MESSAGES OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function saveMessage(messageData) {
  try {
    const docRef = await addDoc(collection(db, 'messages'), {
      ...messageData,
      createdAt: serverTimestamp(),
      read: false
    });
    console.log('✅ Message saved');
    return docRef.id;
  } catch (error) {
    console.error('Error saving message:', error);
    return null;
  }
}

export async function getMessages() {
  try {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
}

export async function deleteMessage(messageId) {
  try {
    await deleteDoc(doc(db, 'messages', messageId));
    return true;
  } catch (error) {
    console.error('Error deleting message:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// VISITOR TRACKING
// ═══════════════════════════════════════════════════════════

export async function trackVisit(visitorData) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const docRef = doc(db, 'visitors', today);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const current = docSnap.data();
      await updateDoc(docRef, {
        count: (current.count || 0) + 1,
        lastVisit: serverTimestamp()
      });
    } else {
      await setDoc(docRef, {
        date: today,
        count: 1,
        firstVisit: serverTimestamp(),
        lastVisit: serverTimestamp()
      });
    }
    console.log('✅ Visit tracked');
  } catch (error) {
    console.error('Error tracking visit:', error);
  }
}

export async function getVisitorStats() {
  try {
    const q = query(collection(db, 'visitors'), orderBy('date', 'desc'), limit(30));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting visitors:', error);
    return [];
  }
}

// ═══════════════════════════════════════════════════════════
// CHAT OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function saveChatMessage(chatData) {
  try {
    const docRef = await addDoc(collection(db, 'chats'), {
      ...chatData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error saving chat:', error);
    return null;
  }
}

export async function getChatMessages(sessionId) {
  try {
    const q = query(
      collection(db, 'chats'),
      where('sessionId', '==', sessionId),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting chats:', error);
    return [];
  }
}

// ═══════════════════════════════════════════════════════════
// REVIEWS OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function getReviews() {
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting reviews:', error);
    return [];
  }
}

export async function addReview(reviewData) {
  try {
    const docRef = await addDoc(collection(db, 'reviews'), {
      ...reviewData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding review:', error);
    return null;
  }
}

export async function deleteReview(reviewId) {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
    return true;
  } catch (error) {
    console.error('Error deleting review:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// SALES OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function getSales() {
  try {
    const q = query(collection(db, 'sales'), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting sales:', error);
    return [];
  }
}

export async function addSale(saleData) {
  try {
    const docRef = await addDoc(collection(db, 'sales'), {
      ...saleData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding sale:', error);
    return null;
  }
}

export async function deleteSale(saleId) {
  try {
    await deleteDoc(doc(db, 'sales', saleId));
    return true;
  } catch (error) {
    console.error('Error deleting sale:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// NEWSLETTER OPERATIONS
// ═══════════════════════════════════════════════════════════

export async function subscribeNewsletter(email) {
  try {
    // Check if already subscribed
    const q = query(collection(db, 'newsletter'), where('email', '==', email));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return { success: false, message: 'Already subscribed' };
    }

    await addDoc(collection(db, 'newsletter'), {
      email,
      subscribedAt: serverTimestamp()
    });
    return { success: true, message: 'Subscribed successfully' };
  } catch (error) {
    console.error('Error subscribing:', error);
    return { success: false, message: 'Error occurred' };
  }
}

export async function getNewsletterSubscribers() {
  try {
    const q = query(collection(db, 'newsletter'), orderBy('subscribedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting subscribers:', error);
    return [];
  }
}

// ═══════════════════════════════════════════════════════════
// IMAGE UPLOAD TO STORAGE
// ═══════════════════════════════════════════════════════════

export async function uploadImage(file, path = 'images') {
  try {
    const timestamp = Date.now();
    const fileName = `${path}/${timestamp}_${file.name}`;
    const storageRef = ref(storage, fileName);
    
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    
    console.log('✅ Image uploaded:', downloadURL);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
}

export async function deleteImage(imageUrl) {
  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
    return true;
  } catch (error) {
    console.error('Error deleting image:', error);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════
// REALTIME LISTENERS
// ═══════════════════════════════════════════════════════════

import { onSnapshot } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

export function listenToProjects(callback) {
  const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(projects);
  });
}

export function listenToMessages(callback) {
  const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(messages);
  });
}

console.log('📦 Firebase Service loaded successfully');