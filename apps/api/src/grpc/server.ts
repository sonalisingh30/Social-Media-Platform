import {
	AdminService,
	AuthService,
	BookmarksService,
	CommentsService,
	FeedService,
	FollowsService,
	LikesService,
	NotificationsService,
	PostsService,
	ReportsService,
	SearchService,
	UsersService,
} from "@chirp/proto";
import { Server, ServerCredentials } from "@grpc/grpc-js";
import { adaptService } from "@protobuf-ts/grpc-backend";
import { adminHandler } from "./handlers/admin.handler";
import { authHandler } from "./handlers/auth.handler";
import { bookmarksHandler } from "./handlers/bookmarks.handler";
import { commentsHandler } from "./handlers/comments.handler";
import { feedHandler } from "./handlers/feed.handler";
import { followsHandler } from "./handlers/follows.handler";
import { likesHandler } from "./handlers/likes.handler";
import { notificationsHandler } from "./handlers/notifications.handler";
import { postsHandler } from "./handlers/posts.handler";
import { reportsHandler } from "./handlers/reports.handler";
import { searchHandler } from "./handlers/search.handler";
import { usersHandler } from "./handlers/users.handler";
import { wrapGrpcService } from "./wrap-handler";

export function startGrpcServer(port: number): Promise<Server> {
	const server = new Server();

	// Register all service handlers (wrapped for tracing + consistent errors)
	server.addService(...adaptService(AuthService, wrapGrpcService("AuthService", authHandler)));
	server.addService(...adaptService(PostsService, wrapGrpcService("PostsService", postsHandler)));
	server.addService(
		...adaptService(CommentsService, wrapGrpcService("CommentsService", commentsHandler)),
	);
	server.addService(...adaptService(LikesService, wrapGrpcService("LikesService", likesHandler)));
	server.addService(
		...adaptService(FollowsService, wrapGrpcService("FollowsService", followsHandler)),
	);
	server.addService(...adaptService(FeedService, wrapGrpcService("FeedService", feedHandler)));
	server.addService(
		...adaptService(SearchService, wrapGrpcService("SearchService", searchHandler)),
	);
	server.addService(...adaptService(UsersService, wrapGrpcService("UsersService", usersHandler)));
	server.addService(...adaptService(AdminService, wrapGrpcService("AdminService", adminHandler)));
	server.addService(
		...adaptService(
			NotificationsService,
			wrapGrpcService("NotificationsService", notificationsHandler),
		),
	);
	server.addService(
		...adaptService(BookmarksService, wrapGrpcService("BookmarksService", bookmarksHandler)),
	);
	server.addService(
		...adaptService(ReportsService, wrapGrpcService("ReportsService", reportsHandler)),
	);

	return new Promise((resolve, reject) => {
		server.bindAsync(`0.0.0.0:${port}`, ServerCredentials.createInsecure(), (error, boundPort) => {
			if (error) {
				console.error("Failed to bind gRPC server:", error);
				reject(error);
				return;
			}
			console.log(`   gRPC server bound to port ${boundPort}`);
			resolve(server);
		});
	});
}
