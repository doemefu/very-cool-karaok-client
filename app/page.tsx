"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import useLocalStorage from "@/hooks/useLocalStorage";
import { User } from "@/types/user";
import { ApplicationError } from "@/types/error";
import { Layout, Card, Input, Button, Tabs, Alert, Typography, Form } from "antd";
import { UserOutlined, LockOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import Image from "next/image";

const { Content } = Layout;
const { Text } = Typography;

interface RegisterFormValues {
  username: string;
  password: string;
  confirmPassword: string;
}

interface LoginFormValues {
  username: string;
  password: string;
}

export default function LandingPage() {
  const router = useRouter();
  const apiService = useApi();
  const { set: setToken } = useLocalStorage("token", "");
  const { set: setUserId } = useLocalStorage("id", "");
  const { set: setUsername } = useLocalStorage("username", "");

  const [activeTab, setActiveTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();

  const handleRegister = async (values: RegisterFormValues) => {
    setLoading(true);
    try {
      const { username, password } = values;

      const response = await apiService.post<User>("/users", { username, password });
      // console.log(response);

      if (response.token) {
        setToken(response.token);
      }
      if (response.id) {
        setUserId(response.id);
      }
      if (response.username) {
        setUsername(response.username);
      }

      router.push("/dashboard");
    } catch (error) {
      // Network error: fetch throws TypeError when server is unreachable
      if (error instanceof TypeError) {
        setError("Server unreachable. Please check your connection.");
        return;
      }

      // API error with status code
      const status = (error as ApplicationError).status;

      if (status === 409) {
        registerForm.setFields([
          {
            name: "username",
            errors: ["Username already taken, please choose another"],
          },
        ]);
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const response = await apiService.post<User>("/auth/login", values);

      if (response.token) {
        setToken(response.token);
      }
      if (response.id) {
        setUserId(response.id);
      }
      if (response.username) {
        setUsername(response.username);
      }

      router.push("/dashboard");
    } catch (error) {
      const status = (error as ApplicationError).status;
      if (status === 401) {
        setError("Invalid credentials. Please check your username and password.");
      } else {
        setError("Server unreachable. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loginTab = (
    <Form form={loginForm} onFinish={handleLogin} layout="vertical" size="large" onChange={() => setError("")}>
      <Form.Item
        name="username"
        rules={[
          { required: true, message: "Please enter a username" },
          { max: 30, message: "Username cannot exceed 30 characters" },
        ]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="Username"
          maxLength={30}
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[{ required: true, message: "Please enter your password" }]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="Password" iconRender={(v) => v ? <EyeOutlined style={{ color: "rgba(255,255,255,0.35)" }} /> : <EyeInvisibleOutlined style={{ color: "rgba(255,255,255,0.35)" }} />} />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={loading}>
          Login
        </Button>
      </Form.Item>
    </Form>
  );

  const registerTab = (
    <Form form={registerForm} onFinish={handleRegister} layout="vertical" size="large" onChange={() => setError("")}>
      <Form.Item
        name="username"
        rules={[
          { required: true, message: "Please enter a username" },
          { max: 30, message: "Username cannot exceed 30 characters" },
        ]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="Username"
          maxLength={30}
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[
          { required: true, message: "Please enter a password" },
          { min: 6, message: "Password must be at least 6 characters" },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="Password" iconRender={(v) => v ? <EyeOutlined style={{ color: "rgba(255,255,255,0.35)" }} /> : <EyeInvisibleOutlined style={{ color: "rgba(255,255,255,0.35)" }} />} />
      </Form.Item>

      <Form.Item
        name="confirmPassword"
        dependencies={["password"]}
        rules={[
          { required: true, message: "Please confirm your password" },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error("Passwords do not match"));
            },
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="Confirm Password" iconRender={(v) => v ? <EyeOutlined style={{ color: "rgba(255,255,255,0.35)" }} /> : <EyeInvisibleOutlined style={{ color: "rgba(255,255,255,0.35)" }} />} />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={loading}>
          Register
        </Button>
      </Form.Item>
    </Form>
  );

  const tabItems = [
    {
      key: "login",
      label: "Login",
      children: loginTab,
    },
    {
      key: "register",
      label: "Register",
      children: registerTab,
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#0D0D1A" }}>
      <Content
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1400,
            display: "grid",
            gridTemplateColumns: "3fr 3fr",
            gap: 0,
            alignItems: "center",
          }}
        >
          {/* Left Column - Branding */}
          <div style={{ textAlign: "center" }}>
            <Image
              src="/Logo2.svg"
              alt="Karaokee"
              width={1100}
              height={1100}
              style={{ maxWidth: "100%", height: "auto", marginBottom: 1 }}
            />
            <Text
              style={{
                color: "#00C2FF",
                fontSize: 28,
                fontWeight: 300,
                display: "block",
              }}
            >
              Your night. Your songs.
            </Text>
          </div>

          {/* Right Column - Auth Forms */}
          <Card style={{ width: "100%", margin: "0 auto", padding: "16px 8px" }}>
            {error && (
              <Alert
                description={error}
                type="error"
                closable
                style={{ marginBottom: 24 }}
              />
            )}
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
              size="large"
            />
          </Card>
        </div>
      </Content>
    </Layout>
  );
}
