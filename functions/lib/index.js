"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncInstagramFeedManual = exports.syncInstagramFeed = exports.publishEvent = exports.createRsvp = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const zod_1 = require("zod");
const ngeohash_1 = require("ngeohash");
const axios_1 = __importDefault(require("axios"));
admin.initializeApp();
const db = admin.firestore();
// ===== SCHEMAS =====
const createRsvpSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
});
const publishEventSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
});
// ===== HELPER FUNCTIONS =====
function generateSearchText(...fields) {
    return fields
        .filter((f) => f)
        .join(' ')
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
// ===== RSVP CREATION =====
exports.createRsvp = functions.https.onCall(async (data, context) => {
    // Validate authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    // Validate input
    const parsed = createRsvpSchema.safeParse(data);
    if (!parsed.success) {
        throw new functions.https.HttpsError('invalid-argument', parsed.error.message);
    }
    const { eventId, email } = parsed.data;
    const userId = context.auth.uid;
    try {
        // Run in transaction to ensure consistency
        const result = await db.runTransaction(async (transaction) => {
            // Get event
            const eventRef = db.collection('events').doc(eventId);
            const eventDoc = await transaction.get(eventRef);
            if (!eventDoc.exists) {
                throw new functions.https.HttpsError('not-found', 'Event not found');
            }
            const eventData = eventDoc.data();
            // Check if RSVP is open
            if (!eventData.rsvpOpen) {
                throw new functions.https.HttpsError('failed-precondition', 'RSVP is closed for this event');
            }
            // Check if event is in the future
            if (eventData.startAt.toDate() < new Date()) {
                throw new functions.https.HttpsError('failed-precondition', 'Cannot RSVP to past events');
            }
            // Check if user already has an RSVP
            const existingRsvpQuery = await db
                .collection('rsvps')
                .where('eventRef', '==', eventId)
                .where('userRef', '==', userId)
                .limit(1)
                .get();
            if (!existingRsvpQuery.empty) {
                throw new functions.https.HttpsError('already-exists', 'You have already RSVP\'d to this event');
            }
            // Check capacity
            let status = 'going';
            if (eventData.capacity) {
                const rsvpCount = await db
                    .collection('rsvps')
                    .where('eventRef', '==', eventId)
                    .where('status', '==', 'going')
                    .count()
                    .get();
                if (rsvpCount.data().count >= eventData.capacity) {
                    status = 'waitlist';
                }
            }
            // Create RSVP
            const rsvpRef = db.collection('rsvps').doc();
            const rsvpData = {
                eventRef: eventId,
                userRef: userId,
                email,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                status,
            };
            transaction.create(rsvpRef, rsvpData);
            return { rsvpId: rsvpRef.id, status };
        });
        return Object.assign({ success: true }, result);
    }
    catch (error) {
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        console.error('Error creating RSVP:', error);
        throw new functions.https.HttpsError('internal', 'Failed to create RSVP');
    }
});
// ===== PUBLISH EVENT =====
exports.publishEvent = functions.https.onCall(async (data, context) => {
    var _a;
    // Check authentication and admin role
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const userDoc = await db.collection('users').doc(context.auth.uid).get();
    if (!userDoc.exists || ((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'User must be an admin');
    }
    // Validate input
    const parsed = publishEventSchema.safeParse(data);
    if (!parsed.success) {
        throw new functions.https.HttpsError('invalid-argument', parsed.error.message);
    }
    const { eventId } = parsed.data;
    try {
        const eventRef = db.collection('events').doc(eventId);
        const eventDoc = await eventRef.get();
        if (!eventDoc.exists) {
            throw new functions.https.HttpsError('not-found', 'Event not found');
        }
        const eventData = eventDoc.data();
        // Get venue for geocoding
        const venueDoc = await db.collection('venues').doc(eventData.venueRef).get();
        if (!venueDoc.exists) {
            throw new functions.https.HttpsError('failed-precondition', 'Event venue not found');
        }
        const venueData = venueDoc.data();
        // Generate derived fields
        const searchText = generateSearchText(eventData.title, eventData.description, venueData.name, venueData.city, venueData.state);
        const geoHash = (0, ngeohash_1.encode)(venueData.lat, venueData.lng, 7);
        // Update event
        await eventRef.update({
            status: 'published',
            searchText,
            geoHash,
            lat: venueData.lat,
            lng: venueData.lng,
            city: venueData.city,
            state: venueData.state,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return { success: true, eventId };
    }
    catch (error) {
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        console.error('Error publishing event:', error);
        throw new functions.https.HttpsError('internal', 'Failed to publish event');
    }
});
// ===== SYNC INSTAGRAM FEED =====
exports.syncInstagramFeed = functions.pubsub
    .schedule('every 6 hours')
    .onRun(async (context) => {
    var _a;
    // This requires Instagram Basic Display API credentials
    const accessToken = (_a = functions.config().instagram) === null || _a === void 0 ? void 0 : _a.access_token;
    if (!accessToken) {
        console.log('Instagram access token not configured');
        return null;
    }
    try {
        // Fetch recent media from Instagram
        const response = await axios_1.default.get('https://graph.instagram.com/me/media', {
            params: {
                fields: 'id,caption,media_type,media_url,permalink,timestamp',
                access_token: accessToken,
                limit: 25,
            },
        });
        const media = response.data.data;
        let successCount = 0;
        const errors = [];
        // Save each post to Firestore
        for (const post of media) {
            try {
                // Check if post already exists
                const existing = await db
                    .collection('media')
                    .where('url', '==', post.permalink)
                    .limit(1)
                    .get();
                if (existing.empty) {
                    await db.collection('media').add({
                        caption: post.caption || '',
                        type: 'instagram',
                        url: post.permalink,
                        instagramEmbedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="${post.permalink}"></blockquote>`,
                        createdAt: admin.firestore.Timestamp.fromDate(new Date(post.timestamp)),
                    });
                    successCount++;
                }
            }
            catch (err) {
                console.error('Error saving post:', err);
                errors.push(`Failed to save post ${post.id}`);
            }
        }
        console.log(`Instagram sync complete: ${successCount} new posts`);
        return { success: true, count: successCount, errors };
    }
    catch (error) {
        console.error('Error syncing Instagram feed:', error);
        return { success: false, error: String(error) };
    }
});
// ===== MANUAL INSTAGRAM SYNC (for testing/manual trigger) =====
exports.syncInstagramFeedManual = functions.https.onCall(async (data, context) => {
    var _a, _b;
    // Check admin
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }
    const userDoc = await db.collection('users').doc(context.auth.uid).get();
    if (!userDoc.exists || ((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'User must be an admin');
    }
    // Call the same logic as scheduled function
    const accessToken = (_b = functions.config().instagram) === null || _b === void 0 ? void 0 : _b.access_token;
    if (!accessToken) {
        throw new functions.https.HttpsError('failed-precondition', 'Instagram not configured');
    }
    try {
        const response = await axios_1.default.get('https://graph.instagram.com/me/media', {
            params: {
                fields: 'id,caption,media_type,media_url,permalink,timestamp',
                access_token: accessToken,
                limit: 25,
            },
        });
        const media = response.data.data;
        let successCount = 0;
        for (const post of media) {
            const existing = await db
                .collection('media')
                .where('url', '==', post.permalink)
                .limit(1)
                .get();
            if (existing.empty) {
                await db.collection('media').add({
                    caption: post.caption || '',
                    type: 'instagram',
                    url: post.permalink,
                    instagramEmbedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="${post.permalink}"></blockquote>`,
                    createdAt: admin.firestore.Timestamp.fromDate(new Date(post.timestamp)),
                });
                successCount++;
            }
        }
        return { success: true, count: successCount };
    }
    catch (error) {
        console.error('Error syncing Instagram:', error);
        throw new functions.https.HttpsError('internal', 'Failed to sync Instagram feed');
    }
});
//# sourceMappingURL=index.js.map