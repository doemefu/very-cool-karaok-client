"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSessionReview } from "@/hooks/useSessionReview";
import { useSessionStatus } from "@/hooks/useSessionStatus";
import useLocalStorage from "@/hooks/useLocalStorage";
import { Layout, Button, Typography, Spin, Avatar, Badge } from "antd";
import { ArrowLeftOutlined, TrophyOutlined, UserOutlined } from "@ant-design/icons";
import Image from "next/image";
import { HEADER_HEIGHT } from "@/constants/dimensions";
import ParticipantLabel from "@/components/ParticipantLabel";

const wrapStyles = `
  @keyframes wrapFadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .wrap-title {
    display: inline-block;
    opacity: 0;
    animation: wrapFadeIn 0.4s ease-out 0.1s forwards;
  }
  .wrap-subtitle {
    opacity: 0;
    animation: wrapFadeIn 0.4s ease-out 0.3s forwards;
  }
`;

const { Header, Content } = Layout;
const { Text, Title } = Typography;

export default function SessionReviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { clear: clearSessionId } = useLocalStorage<string>("sessionId", "");
  const { value: userId } = useLocalStorage<string>("id", "");
  const { reviewSongs, isLoading } = useSessionReview(sessionId, true);
  const { participants, adminId } = useSessionStatus(sessionId, userId ?? "");

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS = ["#FF2D7E", "#00C2FF", "#7B61FF", "#C0C0C0", "#E8E8FF"];
    const PARTICLE_COUNT = 160;

    type Particle = {
      x: number; y: number;
      vx: number; vy: number;
      color: string;
      w: number; h: number;
      rotation: number; rotationSpeed: number;
      opacity: number;
    };

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      w: 6 + Math.random() * 8,
      h: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.15,
      opacity: 0.8 + Math.random() * 0.2,
    }));

    let rafId: number = 0;
    let done = false;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let allGone = true;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rotation += p.rotationSpeed;
        if (p.y > canvas.height + 20) {
          p.opacity -= 0.02;
        }
        if (p.opacity > 0) allGone = false;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (!done && !allGone) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const timeout = setTimeout(() => { rafId = requestAnimationFrame(draw); }, 300);

    return () => {
      done = true;
      clearTimeout(timeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleBackToDashboard = () => {
    clearSessionId();
    router.push("/dashboard");
  };

  return (
    <Layout style={{ minHeight: "100vh", background: "#0D0D1A" }}>
      <style>{wrapStyles}</style>
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100%", height: "100%",
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
      <Header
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
          onClick={handleBackToDashboard}
          style={{ color: "#FFFFFF" }}
        >
          Back to Dashboard
        </Button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <TrophyOutlined style={{ color: "#FF2D7E", fontSize: 18 }} />
          <Text style={{ color: "#FFFFFF", fontWeight: 600, fontSize: 15 }}>Session Review</Text>
        </div>
        <div style={{ width: 160 }} />
      </Header>

      <Layout style={{ background: "transparent", height: `calc(100vh - ${HEADER_HEIGHT}px)`, overflow: "hidden" }}>

        <Content style={{ padding: "12px 16px", display: "flex", alignItems: "center" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "2fr 3fr", gap: 0, alignItems: "center" }}>

            {/* Left — Logo */}
            <div style={{ textAlign: "center" }}>
              <Image src="/Logo3.svg" alt="Karaokee" width={1100} height={1100} style={{ maxWidth: "100%", height: "auto" }} />
            </div>

            {/* Right — Content */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16, maxHeight: "calc(100vh - 80px)", overflowY: "auto", alignItems: "flex-start", paddingLeft: 8 }}>
              <div style={{ textAlign: "left" }}>
                <Title level={2} style={{ color: "#FF2D7E", margin: 0 }}>
                  <span className="wrap-title">{"That's a wrap!"}</span>
                </Title>
                <Text className="wrap-subtitle" style={{ color: "rgba(255,255,255,0.45)", fontSize: 15, display: "block", marginTop: 8, marginBottom: 16 }}>
                  Here&apos;s everything that was performed tonight
                </Text>
              </div>

            {isLoading ? (
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
                <Spin size="large" />
              </div>
            ) : reviewSongs.length === 0 ? (
              <Text style={{ color: "rgba(255,255,255,0.3)", display: "block", textAlign: "center" }}>
                No songs were played this session.
              </Text>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
                {reviewSongs.map((song, index) => (
                  <div
                    key={song.id}
                    style={{
                      background: "#1A1A2E",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <Text style={{ color: "rgba(255,255,255,0.3)", fontSize: 13, width: 24, textAlign: "right", flexShrink: 0 }}>
                      {index + 1}
                    </Text>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: "#FFFFFF", fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {song.title}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
                        {song.artist}
                        {song.addedBy && (
                          <span style={{ marginLeft: 8, color: "rgba(255, 45, 126, 0.7)" }}>
                            · added by {song.addedBy.username}
                          </span>
                        )}
                      </div>
                    </div>
                    {song.currentVoteCount > 0 && (
                      <div style={{ background: "rgba(255,45,126,0.1)", border: "1px solid rgba(255,45,126,0.25)", borderRadius: 12, padding: "2px 10px", flexShrink: 0 }}>
                        <Text style={{ color: "#FF2D7E", fontSize: 12 }}>
                          {song.currentVoteCount} {song.currentVoteCount === 1 ? "vote" : "votes"}
                        </Text>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            </div> {/* Right — Content */}
          </div> {/* grid */}
        </Content>

        <Layout.Sider
          width={280}
          style={{
            background: "#1A1A2E",
            borderLeft: "1px solid rgba(255, 255, 255, 0.1)",
            overflowY: "auto",
            padding: "24px",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: 600, fontSize: 15, display: "block", marginBottom: 16 }}>
            Party People <Badge count={participants.length} style={{ backgroundColor: "#00C2FF" }} />
          </Text>
          {participants.length === 0 ? (
            <Text style={{ color: "rgba(255,255,255,0.3)" }}>No participants</Text>
          ) : (
            participants.map((p) => {
              const isMe = String(p.id) === String(userId);
              return (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 8,
                    padding: "6px 8px",
                    borderRadius: 8,
                    background: isMe ? "rgba(0, 194, 255, 0.08)" : "transparent",
                  }}
                >
                  <Avatar size={28} icon={<UserOutlined />} style={{ background: "rgba(0, 194, 255, 0.3)", flexShrink: 0 }} />
                  <Text style={{ color: "#FFFFFF", fontSize: 13 }}>
                    {p.username}
                    <ParticipantLabel participantId={p.id} userId={userId ?? ""} adminId={adminId} />
                  </Text>
                </div>
              );
            })
          )}
        </Layout.Sider>
      </Layout>
    </Layout>
  );
}
