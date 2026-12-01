package com.wishink.server;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import com.wishink.server.WishInkModels.CategoryTab;
import com.wishink.server.WishInkModels.Database;
import com.wishink.server.WishInkModels.MediaCard;
import com.wishink.server.WishInkModels.TabGroup;
import com.wishink.server.WishInkModels.UserAccount;
import com.wishink.server.WishInkModels.Workspace;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Executors;

/**
 * Lightweight standalone Java 17+ REST API server for wishInk using
 * {@code com.sun.net.httpserver.HttpServer} with CORS and JSON persistence.
 */
public class WishInkServer {

    private static final Database db = new Database();
    private static final String[] AVATAR_COLORS = new String[]{
            "#75965C", "#D99B38", "#D98A8C", "#2B422E", "#94B963"
    };

    public static void main(String[] args) throws IOException {
        int port = 8080;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isBlank()) {
            try { port = Integer.parseInt(envPort.trim()); } catch (NumberFormatException ignored) {}
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.setExecutor(Executors.newFixedThreadPool(8));

        server.createContext("/api/health", WishInkServer::handleHealth);
        server.createContext("/api/auth/", WishInkServer::handleAuth);
        server.createContext("/api/workspace", WishInkServer::handleWorkspace);
        server.createContext("/api/cards", WishInkServer::handleCards);

        server.start();
        System.out.println("wishInk Java Backend listening on http://localhost:" + port);
    }

    private static void addCors(HttpExchange exchange) {
        Headers h = exchange.getResponseHeaders();
        h.set("Access-Control-Allow-Origin", "*");
        h.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        h.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
        h.set("Content-Type", "application/json; charset=utf-8");
    }

    private static boolean preflight(HttpExchange exchange) throws IOException {
        addCors(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
            return true;
        }
        return false;
    }

    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void sendError(HttpExchange exchange, int status, String msg) throws IOException {
        sendJson(exchange, status, "{\"error\":" + JsonUtil.quote(msg) + "}");
    }

    private static String readBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static String extractToken(HttpExchange exchange) {
        String auth = exchange.getRequestHeaders().getFirst("Authorization");
        if (auth != null && auth.startsWith("Bearer ")) {
            return auth.substring(7).trim();
        }
        return "";
    }

    private static UserAccount resolveUser(HttpExchange exchange) {
        String token = extractToken(exchange);
        if (token.isEmpty()) return null;
        synchronized (db) {
            String userId = db.sessions.get(token);
            return userId != null ? db.usersById.get(userId) : null;
        }
    }

    private static Workspace resolveWorkspace(HttpExchange exchange) {
        UserAccount ua = resolveUser(exchange);
        return db.getWorkspace(ua != null ? ua.id : "guest");
    }

    private static void handleHealth(HttpExchange exchange) throws IOException {
        if (preflight(exchange)) return;
        Workspace ws = resolveWorkspace(exchange);
        synchronized (db) {
            sendJson(exchange, 200, "{"
                    + "\"status\":\"ok\","
                    + "\"service\":\"wishInk Java 17+ REST API\","
                    + "\"ownerId\":" + JsonUtil.quote(ws.ownerId) + ","
                    + "\"cardCount\":" + ws.cardsById.size() + ","
                    + "\"tabCount\":" + ws.tabs.size()
                    + "}");
        }
    }

    private static void handleAuth(HttpExchange exchange) throws IOException {
        if (preflight(exchange)) return;
        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod().toUpperCase();

        if (path.endsWith("/signup") && "POST".equals(method)) {
            Map<String, Object> body = JsonUtil.parseObject(readBody(exchange));
            String name = JsonUtil.asString(body, "name", "").trim();
            String email = JsonUtil.asString(body, "email", "").trim().toLowerCase(Locale.ROOT);
            String password = JsonUtil.asString(body, "password", "");
            if (name.isEmpty() || email.isEmpty() || password.length() < 4) {
                sendError(exchange, 400, "Name, email, and password (4+ chars) are required.");
                return;
            }
            synchronized (db) {
                if (db.usersByEmail.containsKey(email)) {
                    sendError(exchange, 409, "An account with this email already exists.");
                    return;
                }
                String userId = "user-" + (db.usersById.size() + 1);
                String color = AVATAR_COLORS[db.usersById.size() % AVATAR_COLORS.length];
                UserAccount ua = new UserAccount(
                        userId, name, email,
                        Database.hashPassword(password),
                        color, Instant.now().toString()
                );
                db.usersById.put(userId, ua);
                db.usersByEmail.put(email, ua);
                String token = Database.newToken();
                db.sessions.put(token, userId);
                db.getWorkspace(userId);
                db.save();
                sendJson(exchange, 201, "{\"token\":" + JsonUtil.quote(token) + ",\"user\":" + ua.toPublicJson() + "}");
            }
            return;
        }

        if (path.endsWith("/login") && "POST".equals(method)) {
            Map<String, Object> body = JsonUtil.parseObject(readBody(exchange));
            String email = JsonUtil.asString(body, "email", "").trim().toLowerCase(Locale.ROOT);
            String password = JsonUtil.asString(body, "password", "");
            synchronized (db) {
                UserAccount ua = db.usersByEmail.get(email);
                if (ua == null || !ua.passwordHash.equals(Database.hashPassword(password))) {
                    sendError(exchange, 401, "Invalid email or password.");
                    return;
                }
                String token = Database.newToken();
                db.sessions.put(token, ua.id);
                db.save();
                sendJson(exchange, 200, "{\"token\":" + JsonUtil.quote(token) + ",\"user\":" + ua.toPublicJson() + "}");
            }
            return;
        }

        if (path.endsWith("/me") && "GET".equals(method)) {
            UserAccount ua = resolveUser(exchange);
            if (ua == null) sendJson(exchange, 200, "{\"authenticated\":false,\"user\":null}");
            else sendJson(exchange, 200, "{\"authenticated\":true,\"user\":" + ua.toPublicJson() + "}");
            return;
        }

        if (path.endsWith("/logout") && "POST".equals(method)) {
            String token = extractToken(exchange);
            synchronized (db) {
                if (!token.isEmpty()) {
                    db.sessions.remove(token);
                    db.save();
                }
            }
            sendJson(exchange, 200, "{\"loggedOut\":true}");
            return;
        }

        sendError(exchange, 404, "Unknown auth route");
    }

    @SuppressWarnings("unchecked")
    private static void handleWorkspace(HttpExchange exchange) throws IOException {
        if (preflight(exchange)) return;
        Workspace ws = resolveWorkspace(exchange);
        String method = exchange.getRequestMethod().toUpperCase();

        if ("GET".equals(method)) {
            synchronized (db) {
                sendJson(exchange, 200, ws.toJson());
            }
            return;
        }

        if ("POST".equals(method) || "PUT".equals(method)) {
            Map<String, Object> body = JsonUtil.parseObject(readBody(exchange));
            synchronized (db) {
                if (body.containsKey("activeTabId")) {
                    ws.activeTabId = JsonUtil.asString(body, "activeTabId", ws.activeTabId);
                }
                if (body.containsKey("tabGroups")) {
                    ws.tabGroups.clear();
                    for (Object gObj : JsonUtil.asList(body, "tabGroups")) {
                        Map<String, Object> gm = (Map<String, Object>) gObj;
                        ws.tabGroups.add(new TabGroup(
                                JsonUtil.asString(gm, "id", "grp-" + System.currentTimeMillis()),
                                JsonUtil.asString(gm, "name", "Group"),
                                JsonUtil.asString(gm, "color", "#75965C"),
                                JsonUtil.asBoolean(gm, "collapsed", false)
                        ));
                    }
                }
                if (body.containsKey("tabs")) {
                    ws.tabs.clear();
                    for (Object tObj : JsonUtil.asList(body, "tabs")) {
                        Map<String, Object> tm = (Map<String, Object>) tObj;
                        ws.tabs.add(new CategoryTab(
                                JsonUtil.asString(tm, "id", "tab-" + System.currentTimeMillis()),
                                JsonUtil.asString(tm, "name", "Custom"),
                                JsonUtil.asString(tm, "description", ""),
                                JsonUtil.asString(tm, "groupId", ""),
                                JsonUtil.asBoolean(tm, "custom", true)
                        ));
                    }
                }
                if (body.containsKey("cards")) {
                    ws.cardsById.clear();
                    for (Object cObj : JsonUtil.asList(body, "cards")) {
                        Map<String, Object> cm = (Map<String, Object>) cObj;
                        MediaCard card = new MediaCard(
                                JsonUtil.asString(cm, "id", ws.nextCardId()),
                                JsonUtil.asString(cm, "title", "Untitled"),
                                JsonUtil.asStringList(cm, "alternateTitles"),
                                JsonUtil.asString(cm, "category", "K-Drama"),
                                JsonUtil.asString(cm, "status", "Plan to Watch"),
                                JsonUtil.asInt(cm, "progressCurrent", 0),
                                JsonUtil.asInt(cm, "progressTotal", 16),
                                JsonUtil.asString(cm, "unitLabel", "Ep"),
                                JsonUtil.asDouble(cm, "rating", 4.5),
                                JsonUtil.asInt(cm, "year", 2025),
                                JsonUtil.asString(cm, "posterUrl", ""),
                                JsonUtil.asString(cm, "synopsis", ""),
                                JsonUtil.asString(cm, "notes", ""),
                                JsonUtil.asBoolean(cm, "favorite", false),
                                JsonUtil.asBoolean(cm, "upNext", false)
                        );
                        ws.cardsById.put(card.id, card);
                    }
                }
                db.save();
                sendJson(exchange, 200, ws.toJson());
            }
            return;
        }

        sendError(exchange, 405, "Method not allowed");
    }

    private static void handleCards(HttpExchange exchange) throws IOException {
        if (preflight(exchange)) return;
        Workspace ws = resolveWorkspace(exchange);
        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod().toUpperCase();

        String prefix = "/api/cards/";
        if (path.startsWith(prefix)) {
            String cardId = path.substring(prefix.length());
            if (!cardId.isEmpty()) {
                handleSingleCard(exchange, ws, cardId, method);
                return;
            }
        }

        if ("GET".equals(method)) {
            synchronized (db) {
                StringBuilder sb = new StringBuilder("[");
                int i = 0;
                for (MediaCard card : ws.cardsById.values()) {
                    if (i++ > 0) sb.append(",");
                    sb.append(card.toJson());
                }
                sb.append("]");
                sendJson(exchange, 200, sb.toString());
            }
            return;
        }

        if ("POST".equals(method)) {
            Map<String, Object> body = JsonUtil.parseObject(readBody(exchange));
            String title = JsonUtil.asString(body, "title", "").trim();
            if (title.isEmpty()) {
                sendError(exchange, 400, "Title is required");
                return;
            }
            String category = JsonUtil.asString(body, "category", "K-Drama");
            if ("All".equalsIgnoreCase(category)) category = "K-Drama";
            String status = JsonUtil.asString(body, "status", "Plan to Watch");
            int curr = JsonUtil.asInt(body, "progressCurrent", 0);
            int total = JsonUtil.asInt(body, "progressTotal", 16);
            String unit = JsonUtil.asString(body, "unitLabel", category.toLowerCase().contains("manhwa") || category.toLowerCase().contains("webtoon") ? "Ch" : "Ep");
            double rating = JsonUtil.asDouble(body, "rating", 4.5);
            int year = JsonUtil.asInt(body, "year", 2025);
            String posterUrl = JsonUtil.asString(body, "posterUrl", "");
            String synopsis = JsonUtil.asString(body, "synopsis", "Added to wishInk shelf.");
            String notes = JsonUtil.asString(body, "notes", "");
            boolean favorite = JsonUtil.asBoolean(body, "favorite", false);
            boolean upNext = JsonUtil.asBoolean(body, "upNext", false);
            List<String> alts = JsonUtil.asStringList(body, "alternateTitles");

            synchronized (db) {
                MediaCard card = new MediaCard(
                        ws.nextCardId(), title, alts, category, status,
                        curr, total, unit, rating, year, posterUrl,
                        synopsis, notes, favorite, upNext
                );
                ws.cardsById.put(card.id, card);
                db.save();
                sendJson(exchange, 201, card.toJson());
            }
            return;
        }

        sendError(exchange, 405, "Method not allowed");
    }

    private static void handleSingleCard(HttpExchange exchange, Workspace ws, String cardId, String method) throws IOException {
        synchronized (db) {
            MediaCard card = ws.cardsById.get(cardId);
            if (card == null) {
                sendError(exchange, 404, "Card not found");
                return;
            }
            if ("GET".equals(method)) {
                sendJson(exchange, 200, card.toJson());
                return;
            }
            if ("PUT".equals(method)) {
                Map<String, Object> body = JsonUtil.parseObject(readBody(exchange));
                if (body.containsKey("title")) card.title = JsonUtil.asString(body, "title", card.title);
                if (body.containsKey("category")) card.category = JsonUtil.asString(body, "category", card.category);
                if (body.containsKey("status")) card.status = JsonUtil.asString(body, "status", card.status);
                if (body.containsKey("progressCurrent")) card.progressCurrent = JsonUtil.asInt(body, "progressCurrent", card.progressCurrent);
                if (body.containsKey("progressTotal")) card.progressTotal = JsonUtil.asInt(body, "progressTotal", card.progressTotal);
                if (body.containsKey("unitLabel")) card.unitLabel = JsonUtil.asString(body, "unitLabel", card.unitLabel);
                if (body.containsKey("rating")) card.rating = JsonUtil.asDouble(body, "rating", card.rating);
                if (body.containsKey("year")) card.year = JsonUtil.asInt(body, "year", card.year);
                if (body.containsKey("posterUrl")) card.posterUrl = JsonUtil.asString(body, "posterUrl", card.posterUrl);
                if (body.containsKey("synopsis")) card.synopsis = JsonUtil.asString(body, "synopsis", card.synopsis);
                if (body.containsKey("notes")) card.notes = JsonUtil.asString(body, "notes", card.notes);
                if (body.containsKey("favorite")) card.favorite = JsonUtil.asBoolean(body, "favorite", card.favorite);
                if (body.containsKey("upNext")) card.upNext = JsonUtil.asBoolean(body, "upNext", card.upNext);
                if (body.containsKey("alternateTitles")) {
                    card.alternateTitles = new ArrayList<>(JsonUtil.asStringList(body, "alternateTitles"));
                }
                db.save();
                sendJson(exchange, 200, card.toJson());
                return;
            }
            if ("DELETE".equals(method)) {
                ws.cardsById.remove(cardId);
                db.save();
                sendJson(exchange, 200, "{\"deleted\":true,\"id\":" + JsonUtil.quote(cardId) + "}");
                return;
            }
        }
        sendError(exchange, 405, "Method not allowed");
    }
}
