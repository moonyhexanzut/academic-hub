import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function AcademicHub() {
  // ---------------- LOGIN STATE ----------------
  const [user, setUser] = useState(null);
  const [usernameInput, setUsernameInput] = useState("");

  // ---------------- APP STATE ----------------
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [dueInput, setDueInput] = useState("");
  const [timer, setTimer] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);
  const [weeklyStudy, setWeeklyStudy] = useState(0);
  const [aiInput, setAiInput] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  // ---------------- LOAD USER ----------------
  useEffect(() => {
    const savedUser = localStorage.getItem("academicHubUser");
    if (savedUser) setUser(savedUser);
  }, []);

  // ---------------- LOAD USER DATA ----------------
  useEffect(() => {
    if (!user) return;

    const savedData = JSON.parse(localStorage.getItem(`academicHubData_${user}`));
    if (savedData) {
      setTasks(savedData.tasks || []);
      setWeeklyStudy(savedData.weeklyStudy || 0);
    }
  }, [user]);

  // ---------------- SAVE USER DATA ----------------
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(
      `academicHubData_${user}`,
      JSON.stringify({ tasks, weeklyStudy })
    );
  }, [tasks, weeklyStudy, user]);

  // ---------------- TIMER LOGIC ----------------
  useEffect(() => {
    let interval;
    if (isRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsRunning(false);
      setWeeklyStudy((prev) => prev + 25);
      setTimer(1500);
    }
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  const login = () => {
    if (!usernameInput) return;
    localStorage.setItem("academicHubUser", usernameInput);
    setUser(usernameInput);
  };

  const logout = () => {
    localStorage.removeItem("academicHubUser");
    setUser(null);
  };

  const addTask = () => {
    if (!taskInput) return;
    setTasks([...tasks, { text: taskInput, due: dueInput, completed: false }]);
    setTaskInput("");
    setDueInput("");
  };

  const toggleTask = (index) => {
    const updated = [...tasks];
    updated[index].completed = !updated[index].completed;
    setTasks(updated);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const fakeAIResponse = () => {
    setAiResponse(
      "Study Strategy: Break the topic into smaller sections, summarize each part, and quiz yourself after reviewing."
    );
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Card className="rounded-2xl shadow-lg w-96">
          <CardContent className="p-6 space-y-4">
            <h1 className="text-2xl font-bold text-center">Academic Hub Login</h1>
            <Input
              placeholder="Enter username"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
            />
            <Button className="w-full" onClick={login}>
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------------- MAIN APP ----------------
  return (
    <div className="p-6 grid gap-6 md:grid-cols-2">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold col-span-full flex justify-between"
      >
        Academic Hub — {user}
        <Button onClick={logout}>Logout</Button>
      </motion.h1>

      {/* Assignment Dashboard */}
      <Card className="rounded-2xl shadow-lg">
        <CardContent className="p-4 space-y-3">
          <h2 className="text-xl font-semibold">Smart Assignment Dashboard</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Assignment"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
            />
            <Input
              type="date"
              value={dueInput}
              onChange={(e) => setDueInput(e.target.value)}
            />
            <Button onClick={addTask}>Add</Button>
          </div>
          <div className="space-y-2">
            {tasks.map((task, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg border cursor-pointer ${task.completed ? "line-through opacity-50" : ""}`}
                onClick={() => toggleTask(i)}
              >
                {task.text} {task.due && `- Due ${task.due}`}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Study Timer */}
      <Card className="rounded-2xl shadow-lg">
        <CardContent className="p-4 space-y-3 text-center">
          <h2 className="text-xl font-semibold">Study Timer (Pomodoro)</h2>
          <div className="text-4xl font-bold">{formatTime(timer)}</div>
          <Button onClick={() => setIsRunning(!isRunning)}>
            {isRunning ? "Pause" : "Start"}
          </Button>
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card className="rounded-2xl shadow-lg">
        <CardContent className="p-4 space-y-3">
          <h2 className="text-xl font-semibold">Weekly Study Overview</h2>
          <p>Total Study Minutes This Week: {weeklyStudy}</p>
        </CardContent>
      </Card>

      {/* AI Study Helper */}
      <Card className="rounded-2xl shadow-lg">
        <CardContent className="p-4 space-y-3">
          <h2 className="text-xl font-semibold">AI Study Helper</h2>
          <Input
            placeholder="Ask a study question..."
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
          />
          <Button onClick={fakeAIResponse}>Get Help</Button>
          {aiResponse && (
            <div className="p-2 border rounded-lg mt-2">{aiResponse}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
