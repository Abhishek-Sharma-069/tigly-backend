import type { Socket } from "socket.io";
import { RoomManger } from "./RoomMangaer";

export interface User { socket: Socket; name: string }

export class UserManagers {
    private users = new Map<string, User>();
    private waiting = new Set<string>();
    private previous = new Map<string, string>();
    private rooms = new RoomManger();

    initHandler(socket: Socket) {
        for (const event of ["offer", "answer", "ice-candidate"]) {
            socket.on(event, payload => {
                if (typeof payload?.roomId !== "string") return;
                this.rooms.peer(socket.id, payload.roomId)?.socket.emit(event, payload);
            });
        }
        socket.on("skip", ({ roomId }) => {
            if (!this.rooms.peer(socket.id, roomId)) return;
            const peer = this.rooms.close(socket.id);
            if (peer) this.enqueue(peer.socket.id);
            this.enqueue(socket.id);
        });
    }

    addUser(socket: Socket, name: string) {
        if (this.users.has(socket.id)) return;
        this.users.set(socket.id, { socket, name });
        this.enqueue(socket.id);
    }

    removeUser(id: string) {
        this.waiting.delete(id);
        this.users.delete(id);
        const peer = this.rooms.close(id);
        this.previous.delete(id);
        for (const [key, value] of this.previous) {
            if (value === id) this.previous.delete(key);
        }
        if (peer) this.enqueue(peer.socket.id);
    }

    private enqueue(id: string) {
        const user = this.users.get(id);
        if (!user) return;
        for (const candidate of this.waiting) {
            if (candidate === id || this.previous.get(id) === candidate || this.previous.get(candidate) === id) continue;
            this.waiting.delete(candidate);
            this.previous.set(id, candidate);
            this.previous.set(candidate, id);
            this.rooms.createRoom(this.users.get(candidate)!, user);
            return;
        }
        this.waiting.add(id);
    }
}
