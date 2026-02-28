"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

// ---------- Dummy UI Components ----------
const Card = ({ children }) => (
  <div className="border rounded-2xl shadow-lg p-4">{children}</div>
);

const CardContent = ({ children }) => <div className="space-y-3">{children}</div>;

const Button = (props) => (
  <button
    {...props}
    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
  >
    {props.children}
  </button>
);

const Input = (props) => (
  <input
    {...props}
    className="border p-2 rounded w-full focus:outline-blue-500"
  />
);

// ---------- Academic Hub Component ----------
export default function AcademicHub() {
  // ----------- Login State -----------
  const [username, setUsername] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  // ----------- Tasks / Assignment Dashboard -----------
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [dueInput, setDueInput] = useState("");

  // ----------- Timer / Pomodoro -----------
  const [timer, setTimer] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);
  const [weeklyStudy, setWeeklyStudy] = useState(0);

  // ----------- AI Study Helper -----------
  const [aiInput, setAiInput] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  // ----------- Load / Save Local Storage -----------
  useEffect(() => {
    if (loggedIn) {
      const data = localStorage.getItem(`hub-${username}`);
      if (data) {
        const parsed = JSON.parse(data);
        setTasks(parsed.tasks || []);
        setWeeklyStudy(parsed.weeklyStudy || 0);
      }
    }
  }, [loggedIn]);

  useEffect(() => {
    if (loggedIn) {
      localStorage.setItem(
        `hub-${username}`,
        JSON.stringify({ tasks, weeklyStudy })
      );
    }
  }, [tasks, weeklyStudy, loggedIn]);

  // ----------- Timer Logic -----------
  useEffect(() => {
    let interval;
    if (isRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0 && isRunning) {
      setIsRunning(false);
      setWeeklyStudy((prev) => prev + 25);
      setTimer(1500);
    }
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  // ----------- Helper Functions -----------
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
      "This is a study suggestion: Break the topic into smaller sections, summarize each part, and quiz yourself after reviewing."
    );
  };

  // ----------- Render Login Screen -----------
  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <h1 className="text-3xl font-bold mb-4">Academic Hub Login</h1>
        <Input
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Button className="mt-3" onClick={() => setLoggedIn(true)}>
          Login
        </Button>
      </div>
    );
  }

  // ----------- Render Main App -----------
  return (
    <div className="p-6 grid gap-6 md:grid-cols-2">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold col-span-full"
      >
        Academic Hub
      </motion.h1>

      {/* Assignment Dashboard */}
      <Card>
        <CardContent>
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
          <div className="space-y-2 mt-2">
            {tasks.map((task, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg border cursor-pointer ${
                  task.completed ? "line-through opacity-50" : ""
                }`}
                onClick={() => toggleTask(i)}
              >
                {task.text} {task.due && `- Due ${task.due}`}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Study Timer */}
      <Card>
        <CardContent className="text-center">
          <h2 className="text-xl font-semibold">Study Timer (Pomodoro)</h2>
          <div className="text-4xl font-bold">{formatTime(timer)}</div>
          <Button onClick={() => setIsRunning(!isRunning)}>
            {isRunning ? "Pause" : "Start"}
          </Button>
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card>
        <CardContent>
          <h2 className="text-xl font-semibold">Weekly Study Overview</h2>
          <p>Total Study Minutes This Week: {weeklyStudy}</p>
        </CardContent>
      </Card>

      {/* AI Study Helper */}
      <Card>
        <CardContent>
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

      {/* Logout Button */}
      <div className="col-span-full flex justify-end">
        <Button
          className="bg-red-500 hover:bg-red-600"
          onClick={() => setLoggedIn(false)}
        >
          Logout
        </Button>
      </div>
    </div>
  );
}