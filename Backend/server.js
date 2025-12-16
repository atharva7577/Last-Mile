// backend/server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const xml2js = require('xml2js');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow Ngrok and local phones
        methods: ["GET", "POST"]
    }
});

app.use(cors());

// SERVE STATIC FILES (This allows receiver.html and siren.mp3 to be accessible)
app.use(express.static('public'));

const twilio = require('twilio');
const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

// --- MOCK CITIZEN DATABASE (Updated for the Demo) ---
const MOCK_CITIZENS = [
    {
        id: 1,
        name: "Rahul (Urban Techie)",
        location: "Andheri East",
        device: "smartphone",
        connectivity: "4G",
        language: "en-IN",
        phone: process.env.RECIPIENT_PHONE_NUMBER // Your phone for WhatsApp demo
    },
    {
        id: 2,
        name: "Suresh (Migrant Laborer)",
        location: "Kurla Slum",
        device: "feature_phone",
        connectivity: "2G", 
        language: "mr-IN", // Marathi
        phone: null // Simulating generic number
    },
    {
        id: 3,
        name: "Ramesh (Tribal/Remote)",
        location: "Raigad Valley",
        device: "smartphone",
        connectivity: "none", // INTERNET DOWN! Needs Bridgefy
        language: "mr-IN",
        phone: null
    }
];

// Socket.IO Connection Handler
io.on('connection', (socket) => {
    console.log('📱 Client connected:', socket.id);
    
    socket.on('disconnect', () => {
        console.log('📴 Client disconnected:', socket.id);
    });
});

app.get('/api/simulate-alert', (req, res) => {
    fs.readFile('./data/mumbai_alert.xml', 'utf8', (err, data) => {
        if (err) return res.status(500).send("Error reading CAP file");

        xml2js.parseString(data, async (err, result) => {
            if (err) return res.status(500).send("Error parsing XML");

            // 1. Extract Languages
            const infos = result.alert.info;
            const content = {
                'en-IN': infos.find(i => i.language[0] === 'en-IN'),
                'mr-IN': infos.find(i => i.language[0] === 'mr-IN')
            };

            // EMIT REAL-TIME ALERT TO ALL CONNECTED CLIENTS
            const englishAlert = content['en-IN'];
            io.emit('trigger_alert', {
                headline: englishAlert.headline[0].trim(),
                instruction: englishAlert.instruction[0].trim(),
                severity: englishAlert.severity[0].trim(),
                timestamp: new Date().toISOString()
            });
            console.log('🚨 Real-time alert broadcast to all clients!');

            // 2. THE SMART ROUTING ALGORITHM
            const dispatchPromises = MOCK_CITIZENS.map(async (citizen) => {
                let channelUsed = "";
                let messageBody = "";
                let status = "";
                let priority = "Normal";

                // Select Language
                const alertData = content[citizen.language] || content['en-IN'];
                const headline = alertData.headline[0].trim();
                const instruction = alertData.instruction[0].trim();

                // --- LOGIC ENGINE ---
                
                // CASE A: OFFLINE USER (The Bridgefy Mesh Scenario)
                if (citizen.connectivity === 'none') {
                    channelUsed = "Bluetooth Mesh (Bridgefy)";
                    messageBody = `[OFFLINE MODE] ${headline}. Passed via peer-to-peer mesh network.`;
                    status = "Relayed via Peer Node #8821";
                    priority = "CRITICAL";
                } 
                // CASE B: SMARTPHONE + 4G (The WhatsApp Scenario)
                else if (citizen.device === 'smartphone' && citizen.connectivity === '4G') {
                    channelUsed = "WhatsApp Business API";
                    messageBody = `🚨 *MAHARASHTRA GOVT ALERT*\n\n*${headline}*\n\n⚠️ ${instruction}\n\n📍 Safe Zone Map: bit.ly/mum-safe`;
                    status = "Delivered (Blue Ticks)";
                    
                    // ACTUAL TWILIO WHATSAPP SEND
                    if (citizen.phone) {
                        await sendTwilioWhatsApp(messageBody); 
                    }
                } 
                // CASE C: FEATURE PHONE / 2G (The SMS Fallback)
                else {
                    channelUsed = "GSM SMS (High Priority)";
                    messageBody = `${headline}. ${instruction}`;
                    status = "Sent via Tower ID 4021";
                }

                return {
                    citizenName: citizen.name,
                    profile: `${citizen.device} | ${citizen.language} | ${citizen.connectivity}`,
                    decision: `Routing via ${channelUsed}`,
                    message: messageBody,
                    status: status,
                    priority: priority
                };
            });

            const results = await Promise.all(dispatchPromises);

            // 3. IOT SIREN LOGIC
            results.push({
                citizenName: "PUBLIC INFRASTRUCTURE",
                profile: "IoT Siren Network",
                decision: "ACTIVATING PHYSICAL SIRENS",
                message: "Audio Broadcast Triggered",
                status: "Loudspeakers Active in Kurla/Andheri"
            });

            // Return JSON + Audio Trigger Flag
            setTimeout(() => {
                res.json({
                    meta: {
                        total_targets: 35000,
                        delivery_rate: "99.8%",
                        bureaucracy_check: "APPROVED: DM Mumbai Suburban",
                        trigger_siren: true, // Frontend will look for this
                        siren_url: "http://localhost:3000/siren.mp3" // The static file
                    },
                    logs: results
                });
            }, 1000);
        });
    });
});

// Helper: Send Real WhatsApp via Twilio
async function sendTwilioWhatsApp(body) {
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID !== 'your_account_sid_here') {
        try {
            await client.messages.create({
                body: body,
                from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`, // e.g., +14155238886
                to: `whatsapp:${process.env.RECIPIENT_PHONE_NUMBER}`  // Your real number
            });
            console.log("WhatsApp sent successfully");
        } catch (e) {
            console.log("Twilio WhatsApp Error:", e.message);
        }
    }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Maharashtra Disaster Relay Active on ${PORT}`);
    console.log(`📡 Socket.IO enabled for real-time alerts`);
    console.log(`\n🌐 REMINDER: Run Ngrok to enable remote access:`);
    console.log(`   ngrok http ${PORT}`);
    console.log(`\n📱 Receiver page: http://localhost:${PORT}/receiver.html\n`);
});