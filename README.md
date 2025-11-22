# Multi-Gig Planner Agent – Zypher Technical Assessment

This repository contains my submission for the CoreSpeed technical assessment.  
I implemented a small but functional AI agent using the Zypher Agent framework.  
The goal of this project is to demonstrate the ability to understand Zypher,  
structure an agent task, stream runtime events, and build a clean developer experience.

---

## Overview

The **Multi-Gig Planner** agent helps gig workers plan an optimal weekly schedule  
across popular platforms such as:

- DoorDash  
- UberEats  
- Instacart  
- Shipt  
- Roadie  

It compares earning potential, identifies peak hours, and generates a recommended  
weekly plan based on the user’s location, vehicle type, and daily availability.

The agent runs in three modes:

1. **One-shot terminal demo mode**  
2. **Interactive terminal chat mode**  
3. **Web UI mode** (local browser interface with markdown rendering and tables)

---

## Features

### 1. One-shot demo mode

Runs the agent once with a predefined question and streams Zypher task events to the terminal.

```bash
deno task demo
```

---

### 2. Interactive terminal mode

Starts an interactive session where you can type questions and receive  
real-time responses from the agent.

```bash
deno task cli
```

Example:

```
Create a weekly gig plan using DoorDash and UberEats for a driver in Dallas.
```

---

### 3. Web UI (local website)

A browser-based interface built with HTML/CSS and served through Deno.

- Supports formatted Markdown (bold, italic, headings)
- Renders tables cleanly (TailwindUI-style)
- Simple chat-style interface
- Communicates with the Zypher agent through a `/chat` endpoint

Start the web UI:

```bash
deno task web
```

Then open:

```
http://localhost:8000
```

---

## Requirements

- Deno 2.x  
- Anthropic API Key  
- No other dependencies required  
- `FIRECRAWL_API_KEY` is optional (not used in this version)

---

## Setup Instructions

### 1. Install Deno

Install from: https://deno.land

Verify installation:

```bash
deno --version
```

---

### 2. Clone the repository

```bash
git clone https://github.com/AdharshCareer/zypher-multi-gig-planner-agent.git
cd zypher-multi-gig-planner-agent
```

---

### 3. Install dependencies

```bash
deno add jsr:@corespeed/zypher
deno add npm:rxjs-for-await
```

---

### 4. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env` and add your real API key:

```
ANTHROPIC_API_KEY=your_real_key_here
FIRECRAWL_API_KEY=
```

---

## How to Run

### A. Demo Mode (one-shot)

```bash
deno task demo
```

This runs one structured gig-planning request and prints streamed agent events.

---

### B. Interactive CLI Mode

```bash
deno task cli
```

---

### C. Web UI (interactive browser)

```bash
deno task web
```

Then open:

```
http://localhost:8000
```

---

## Project Structure

```
.
├── main.ts                # Zypher agent implementation (demo + CLI modes)
├── server.ts              # HTTP server exposing /chat + serving web UI
├── public/
│   └── index.html         # Web UI (chat interface + Markdown rendering)
├── deno.json              # Deno tasks
├── .env.example           # Environment variables
├── README.md              # Project documentation
└── LICENSE
```

---

## Summary

This project demonstrates:

- Understanding and applying Zypher documentation  
- Creating and running a Zypher agent with Anthropic Claude  
- Using `runTask()` with streamed events  
- Building both CLI and browser-based interfaces  
- Writing clean prompts and structured responses  
- Producing markdown tables optimized for gig workers  

The accompanying demo video shows the code, the one-shot run, the interactive CLI use,  
and the web interface with fully formatted tables.