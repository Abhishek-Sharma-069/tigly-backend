import type { User } from "./UserManager";

export class RoomManger {
    private rooms = new Map<string, [User, User]>();
    private membership = new Map<string, string>();
    private nextId = 1;

    createRoom(first: User, second: User) {
        const roomId = String(this.nextId++);
        this.rooms.set(roomId, [first, second]);
        for (const user of [first, second]) {
            this.membership.set(user.socket.id, roomId);
            user.socket.emit("new-room", { roomId, type: user === first ? "send-offer" : "receive-offer" });
        }
    }

    peer(socketId: string, roomId: string) {
        if (this.membership.get(socketId) !== roomId) return;
        return this.rooms.get(roomId)?.find(user => user.socket.id !== socketId);
    }

    close(socketId: string) {
        const roomId = this.membership.get(socketId);
        if (!roomId) return;
        const peer = this.peer(socketId, roomId);
        this.membership.delete(socketId);
        this.rooms.delete(roomId);
        if (peer) {
            this.membership.delete(peer.socket.id);
            peer.socket.emit("peer-left", { roomId });
        }
        return peer;
    }
}
