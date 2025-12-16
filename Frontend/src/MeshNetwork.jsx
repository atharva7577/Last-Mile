import { useEffect, useState } from 'react'
import './MeshNetwork.css'

function MeshNetwork({ showAnimation }) {
    const [pulseActive, setPulseActive] = useState(false)

    useEffect(() => {
        if (showAnimation) {
            // Start pulse animation when alert is triggered
            setPulseActive(true)
        }
    }, [showAnimation])

    return (
        <div className="mesh-network-container">
            <div className="mesh-header">
                <span className="mesh-icon">📡</span>
                <span className="mesh-title">BRIDGEFY MESH NETWORK</span>
                <span className={`mesh-status ${pulseActive ? 'active' : ''}`}>
                    {pulseActive ? 'RELAYING ALERT' : 'STANDBY'}
                </span>
            </div>

            <svg className="mesh-svg" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
                {/* Define gradients and filters */}
                <defs>
                    <radialGradient id="nodeGradient" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#1e40af" stopOpacity="0.4" />
                    </radialGradient>

                    <radialGradient id="remoteGradient" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#dc2626" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#991b1b" stopOpacity="0.4" />
                    </radialGradient>

                    <filter id="glow">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Connection Lines */}
                {/* Urban to Rural Connection */}
                <line
                    x1="150" y1="200"
                    x2="400" y2="200"
                    className="connection-line"
                    strokeDasharray="5,5"
                />

                {/* Rural to Remote Connection (P2P) */}
                <line
                    x1="400" y1="200"
                    x2="650" y2="200"
                    className="connection-line peer-to-peer"
                    strokeDasharray="10,5"
                />

                {/* Pulse Animations */}
                {pulseActive && (
                    <>
                        {/* Pulse 1: Urban to Rural */}
                        <circle className="pulse pulse-1" cx="150" cy="200" r="8">
                            <animate
                                attributeName="cx"
                                from="150"
                                to="400"
                                dur="1.5s"
                                begin="0s"
                                fill="freeze"
                            />
                        </circle>

                        {/* Pulse 2: Rural to Remote */}
                        <circle className="pulse pulse-2" cx="400" cy="200" r="8">
                            <animate
                                attributeName="cx"
                                from="400"
                                to="650"
                                dur="1.5s"
                                begin="1.5s"
                                fill="freeze"
                            />
                        </circle>
                    </>
                )}

                {/* Node: Urban (Connected to Internet) */}
                <g className="node urban-node">
                    <circle cx="150" cy="200" r="40" fill="url(#nodeGradient)" filter="url(#glow)" />
                    <circle cx="150" cy="200" r="35" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5">
                        {pulseActive && (
                            <animate
                                attributeName="r"
                                from="35"
                                to="50"
                                dur="1s"
                                repeatCount="indefinite"
                            />
                        )}
                    </circle>
                    <text x="150" y="205" textAnchor="middle" className="node-label">
                        📱
                    </text>
                    <text x="150" y="260" textAnchor="middle" className="node-name">
                        URBAN
                    </text>
                    <text x="150" y="280" textAnchor="middle" className="node-status">
                        4G Connected
                    </text>
                </g>

                {/* Node: Rural (Gateway) */}
                <g className="node rural-node">
                    <circle cx="400" cy="200" r="40" fill="url(#nodeGradient)" filter="url(#glow)" />
                    <circle cx="400" cy="200" r="35" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.5">
                        {pulseActive && (
                            <animate
                                attributeName="r"
                                from="35"
                                to="50"
                                dur="1s"
                                begin="1.5s"
                                repeatCount="indefinite"
                            />
                        )}
                    </circle>
                    <text x="400" y="205" textAnchor="middle" className="node-label">
                        📶
                    </text>
                    <text x="400" y="260" textAnchor="middle" className="node-name">
                        RURAL
                    </text>
                    <text x="400" y="280" textAnchor="middle" className="node-status">
                        2G Gateway
                    </text>
                </g>

                {/* Node: Remote (Isolated - P2P Only) */}
                <g className="node remote-node">
                    <circle cx="650" cy="200" r="40" fill="url(#remoteGradient)" filter="url(#glow)" />
                    <circle cx="650" cy="200" r="35" fill="none" stroke="#dc2626" strokeWidth="2" opacity="0.5">
                        {pulseActive && (
                            <animate
                                attributeName="r"
                                from="35"
                                to="50"
                                dur="1s"
                                begin="3s"
                                repeatCount="indefinite"
                            />
                        )}
                    </circle>
                    <text x="650" y="205" textAnchor="middle" className="node-label">
                        ⚠️
                    </text>
                    <text x="650" y="260" textAnchor="middle" className="node-name remote">
                        REMOTE
                    </text>
                    <text x="650" y="280" textAnchor="middle" className="node-status remote">
                        OFFLINE - P2P Only
                    </text>

                    {/* Disconnected Icon */}
                    <text x="650" y="150" textAnchor="middle" className="disconnected-icon">
                        ⚡🚫
                    </text>
                </g>

                {/* Legend */}
                <g className="legend">
                    <text x="20" y="30" className="legend-title">PATH:</text>
                    <line x1="20" y1="50" x2="80" y2="50" className="connection-line" strokeDasharray="5,5" />
                    <text x="90" y="55" className="legend-text">Internet</text>

                    <line x1="20" y1="75" x2="80" y2="75" className="connection-line peer-to-peer" strokeDasharray="10,5" />
                    <text x="90" y="80" className="legend-text">Peer-to-Peer</text>
                </g>
            </svg>

            {pulseActive && (
                <div className="alert-message">
                    🚨 Alert propagating through mesh network: Urban → Rural → Remote
                </div>
            )}
        </div>
    )
}

export default MeshNetwork
