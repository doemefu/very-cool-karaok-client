"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import useLocalStorage from "@/hooks/useLocalStorage";
import { Session } from "@/types/session";
import { Card, Typography, Layout, Button, Input, Alert, Steps, ConfigProvider } from "antd";
import { ArrowLeftOutlined, CheckOutlined } from "@ant-design/icons";
import SongSearchContent from "@/components/SongSearchContent";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

function JoinSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const apiService = useApi();

  const { set: setSessionId, value: currentSessionId } = useLocalStorage<string>("sessionId", "");

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"pin" | "song-selection">("pin");

  useEffect(() => {
    const sessionId = searchParams.get("sessionId");
    const songSelection = searchParams.get("songSelection");
    if (sessionId && songSelection === "true") {
      setSessionId(sessionId);
      setStep("song-selection");
    }
  }, [searchParams, setSessionId]);

  const handleJoinWithPin = async () => {
    setError("");
    if (pin.length !== 6) {
      setError("Please enter a valid 6-character PIN");
      return;
    }

    setIsLoading(true);
    try {
      const session = await apiService.get<Session>(`/sessions/pin/${pin}`);
      const joined = await apiService.post<Session>(
        `/sessions/${session.id}/participants`,
        { gamePin: pin }
      );
      setSessionId(session.id);

      if (joined.requiresSongSelection) {
        setStep("song-selection");
      } else {
        router.push(`/sessions/${session.id}`);
      }
    } catch (error) {
      if (error instanceof TypeError) {
        setError("Server not reachable, please check your connection");
      } else {
        setError("Invalid game pin, please check and try again");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout style={{ minHeight: "100vh", background: "#0D0D1A" }}>
      <Header
        style={{
          background: "#0D0D1A",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
        }}
      >
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => router.push("/dashboard")}
          style={{ marginRight: 16, color: "#FFFFFF" }}
        >
          Back to Dashboard
        </Button>
        <Title level={4} style={{ margin: 0, color: "#FF2D7E" }}>
          Join a Session
        </Title>
      </Header>

      <Content style={{ padding: "48px 24px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <Card style={{ marginBottom: 32, background: "#1A1A2E", border: "1px solid rgba(255, 45, 126, 0.2)" }}>
            <ConfigProvider
              theme={{
                token: {
                  colorPrimary: "#FF2D7E",
                  colorText: "#FFFFFF",
                  colorTextDisabled: "rgba(255,255,255,0.35)",
                  colorTextLabel: "rgba(255,255,255,0.55)",
                  colorBorder: "rgba(255,255,255,0.35)",
                },
                components: {
                  Steps: { navArrowColor: "rgba(255,255,255,0.35)" },
                },
              }}
            >
              <Steps
                current={step === "pin" ? 0 : 1}
                items={[0, 1].map((i) => {
                  const labels = ["Enter PIN", "Add a Song"];
                  const currentIndex = step === "pin" ? 0 : 1;
                  const done = currentIndex > i;
                  const active = currentIndex === i;
                  return {
                    title: <span style={{ color: done ? "#FF2D7E" : active ? "#FFFFFF" : "rgba(255,255,255,0.55)" }}>{labels[i]}</span>,
                    icon: done ? (
                      <span style={{ width: 32, height: 32, borderRadius: "50%", background: "#FF2D7E", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF" }}>
                        <CheckOutlined />
                      </span>
                    ) : undefined,
                  };
                })}
              />
            </ConfigProvider>
          </Card>

          {step === "pin" && (
            <Card>
              <div style={{ textAlign: "center", padding: "48px 24px" }}>
                <Title level={3} style={{ color: "#FFFFFF", marginBottom: 8 }}>
                  Enter Session PIN
                </Title>
                <Text
                  style={{
                    color: "rgba(255, 255, 255, 0.65)",
                    display: "block",
                    marginBottom: 48,
                  }}
                >
                  Get the PIN from your session host
                </Text>

                <Input
                  size="large"
                  placeholder="000000"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.slice(0, 6));
                    setError("");
                  }}
                  onPressEnter={handleJoinWithPin}
                  maxLength={6}
                  style={{
                    fontSize: 32,
                    textAlign: "center",
                    letterSpacing: 8,
                    fontWeight: 700,
                    marginBottom: 32,
                  }}
                />

                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleJoinWithPin}
                  loading={isLoading}
                  style={{ height: 56, fontSize: 18, fontWeight: 600 }}
                >
                  Join Session
                </Button>
                {error && (
                  <Alert
                    type="error"
                    description={error}
                    showIcon
                    closable
                    style={{ marginTop: 16, textAlign: "left" }}
                  />
                )}
              </div>
            </Card>
          )}

          {step === "song-selection" && (
            <Card>
              <div style={{ padding: "24px 0" }}>
                <Title level={3} style={{ color: "#FFFFFF", marginBottom: 8 }}>
                  Add a Song First
                </Title>
                <Text
                  style={{
                    color: "rgba(255, 255, 255, 0.65)",
                    display: "block",
                    marginBottom: 32,
                  }}
                >
                  Search for a song and add it to the queue before entering the session.
                </Text>
                <SongSearchContent
                  sessionId={currentSessionId}
                  onSongAdded={() => router.push(`/sessions/${currentSessionId}`)}
                />
              </div>
            </Card>
          )}
        </div>
      </Content>
    </Layout>
  );
}

export default function JoinSession() {
  return (
    <Suspense>
      <JoinSessionContent />
    </Suspense>
  );
}
