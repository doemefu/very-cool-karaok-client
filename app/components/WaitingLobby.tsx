"use client";

import { Button, Typography, Badge, Alert, Avatar } from "antd";
import { ArrowLeftOutlined, UserOutlined } from "@ant-design/icons";
import Image from "next/image";
import { Participant } from "@/types/session";
import { HEADER_HEIGHT } from "@/constants/dimensions";
import ParticipantLabel from "@/components/ParticipantLabel";

const { Text, Title } = Typography;

interface WaitingLobbyProps {
  sessionName: string;
  sessionDescription: string;
  gamePin: string;
  participants: Participant[];
  isAdmin: boolean;
  userId: string;
  adminId: string;
  error: string;
  startingSession: boolean;
  onStart: () => void;
  onBack: () => void;
}

export default function WaitingLobby({ sessionName, sessionDescription, gamePin, participants, isAdmin, userId, adminId, error, startingSession, onStart, onBack }: WaitingLobbyProps) {
  return (
    <div style={{ minHeight: "100vh", background: "#0D0D1A", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          background: "rgba(13, 13, 26, 0.97)",
          borderBottom: "1px solid rgba(255, 45, 126, 0.20)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: HEADER_HEIGHT,
        }}
      >
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          style={{ color: "#FFFFFF" }}
        >
          Back to Dashboard
        </Button>
        <div style={{ width: 160 }} />
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "12px 16px", minHeight: `calc(100vh - ${HEADER_HEIGHT}px)` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "2fr 3fr", gap: 0, alignItems: "center" }}>

          {/* Left — Logo */}
          <div style={{ textAlign: "center" }}>
            <Image src="/Logo2.svg" alt="Karaokee" width={1100} height={1100} style={{ maxWidth: "100%", height: "auto" }} />
          </div>

          {/* Right — Session info */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ textAlign: "center" }}>
              <Title level={3} style={{ color: "#FFFFFF", margin: 0, fontSize: 22, fontWeight: 700 }}>
                {sessionName || "Karaoke Session"}
              </Title>
              {sessionDescription && (
                <Text style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, display: "block", marginTop: 4 }}>
                  {sessionDescription}
                </Text>
              )}
              <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, display: "block", marginTop: 6 }}>
                {isAdmin ? "Everyone ready? Let's get this party started!" : "Waiting for the party to begin..."}
              </Text>
            </div>

            {gamePin && (
              <div style={{ background: "rgba(255, 45, 126, 0.08)", border: "1px solid rgba(255, 45, 126, 0.30)", borderRadius: 12, padding: "12px 28px", textAlign: "center" }}>
                <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", display: "block", marginBottom: 4 }}>
                  Join with PIN
                </Text>
                <Text copyable style={{ color: "#FF2D7E", fontSize: 28, fontWeight: 800, letterSpacing: "0.22em" }}>
                  {gamePin}
                </Text>
              </div>
            )}

            <div style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: 12, padding: "12px 16px" }}>
              <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
                Participants{" "}
                <Badge count={participants.length} style={{ backgroundColor: "#FF2D7E" }} />
              </Text>
              {participants.length === 0 ? (
                <Text style={{ color: "rgba(255,255,255,0.25)", fontSize: 12 }}>No participants yet...</Text>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {participants.map((p) => {
                    const isMe = String(p.id) === String(userId);
                    return (
                      <div
                        key={p.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "3px 6px",
                          borderRadius: 6,
                          background: isMe ? "rgba(0, 194, 255, 0.08)" : "transparent",
                        }}
                      >
                        <Avatar size={24} icon={<UserOutlined />} style={{ background: "rgba(255, 45, 126, 0.3)", flexShrink: 0 }} />
                        <Text style={{ color: "#FFFFFF", fontSize: 13 }}>
                          {p.username}
                          <ParticipantLabel participantId={p.id} userId={userId} adminId={adminId} />
                        </Text>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {error && (
              <Alert type="error" description={error} closable />
            )}

            {isAdmin && (
              <Button type="primary" size="middle" loading={startingSession} onClick={onStart} style={{ height: 44, fontSize: 15, fontWeight: 600 }}>
                Start the Party
              </Button>
            )}

            {!isAdmin && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: 8, height: 8, borderRadius: "50%", background: "#FF2D7E",
                        animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`, opacity: 0.7,
                      }}
                    />
                  ))}
                  <style>{`
                    @keyframes pulse {
                      0%, 100% { transform: scale(1); opacity: 0.4; }
                      50% { transform: scale(1.4); opacity: 1; }
                    }
                  `}</style>
                </div>
                <Text style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                  Waiting for the Admin to start the Party...
                </Text>
              </div>
            )}
          </div>{/* end right column */}

        </div>{/* end grid */}
      </div>
    </div>
  );
}
