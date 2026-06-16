# Grid War

A real-time multiplayer territory game where players race to capture cells on a shared grid.

## What it does

From a player perspective, I join the grid, pick a name and color, and start claiming territory by clicking cells. Every capture updates in real time for everyone connected, including live leaderboard changes and visual feedback in the grid. The result feels like a fast shared canvas where control changes second by second.

## Technical decisions

### Why Socket.io over raw WebSockets

I chose Socket.io because I wanted real-time behavior without spending extra time rebuilding connection ergonomics. It gives me automatic reconnection, fallback transports when WebSocket upgrades fail, and a clean rooms abstraction if I split the game into separate lobbies later. Raw WebSockets are absolutely fine for simple streams, but in this project Socket.io saved real engineering time.

### Why MongoDB for grid state

I put the grid in MongoDB because concurrent captures still need atomic updates, and a conditional `findOneAndUpdate` gives me lock-check and ownership write in one server-side operation. It keeps race handling predictable without introducing another in-memory system. User leaderboard data is also straightforward to query by sorting `cellCount` descending.

### Conflict resolution

I use a two-lock model to keep captures fair under concurrency. The per-cell `lockedUntil` timestamp prevents the same cell from being captured twice in rapid succession, even when multiple users hit the server at nearly the same moment. The per-user `cooldownUntil` timestamp throttles capture frequency per player. Both are checked against current time on capture so expired locks naturally stop applying.

### Performance on the frontend

Rendering 1200 React cells can get expensive if every socket event causes full-grid updates. I kept updates tight by combining `React.memo` in `Cell`, stable callbacks via `useCallback`, and targeted Zustand updates/selectors so only changed cells re-render when a WebSocket message arrives. That keeps interaction smooth while still reflecting live state immediately.

## Architecture diagram

```text
+------------------+      Socket.io events      +--------------------+      Mongoose queries      +----------------------+
| Browser (React)  | <------------------------> | Express/Node + IO  | <------------------------> | MongoDB (cells/users)|
+------------------+                            +--------------------+                            +----------------------+
```

## Running locally

Prerequisites: Node 18+, a reachable MongoDB instance

```bash
git clone <your-repo-url>
cd gridwar
npm run install:all
```

In terminal 1:

```bash
cd server
npm run dev
```

In terminal 2:

```bash
cd client
npm run dev
```

Then open `http://localhost:5173`.

## Bonus features implemented

- User colors
- Cooldown system
- Cell lock TTL
- Leaderboard with live updates
- Cell highlighting on leaderboard hover
- Pan/zoom on grid
- Ripple animation on capture
- Connection status indicator

## What I'd do with more time

I’d keep MongoDB as the source of truth for game state, but I’d add Postgres for long-term analytics and richer historical reporting if the product grew. I’d also add real authentication so usernames are tied to identities instead of transient socket sessions. After that, I’d prioritize replay/history tooling and richer game mechanics like area-control bonuses (for example, rewarding completed 3x3 captures).
