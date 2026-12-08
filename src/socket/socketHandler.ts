import type { Socket } from "socket.io";
import { UserManagers } from "../managers/UserManager";

export class SocketHandler {
    private users = new UserManagers();
    attach(socket: Socket) {
        this.users.initHandler(socket);
        socket.on("join_room", ({ name }) => this.users.addUser(socket, name));
        socket.on("leave_room", () => this.users.removeUser(socket.id));
        socket.on("disconnect", () => this.users.removeUser(socket.id));
    }
}
