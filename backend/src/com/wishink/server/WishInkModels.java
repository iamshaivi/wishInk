package com.wishink.server;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Domain models, user session store, seed media catalog, and JSON file persistence for wishInk.
 */
public final class WishInkModels {

    private WishInkModels() {}

    public static final class UserAccount {
        public final String id;
        public String name;
        public String email;
        public String passwordHash;
        public String avatarColor;
        public String createdAt;

        public UserAccount(String id, String name, String email, String passwordHash, String avatarColor, String createdAt) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.passwordHash = passwordHash;
            this.avatarColor = avatarColor;
            this.createdAt = createdAt;
        }

        public String toPublicJson() {
            return "{"
                    + "\"id\":" + JsonUtil.quote(id) + ","
                    + "\"name\":" + JsonUtil.quote(name) + ","
                    + "\"email\":" + JsonUtil.quote(email) + ","
                    + "\"avatarColor\":" + JsonUtil.quote(avatarColor) + ","
                    + "\"createdAt\":" + JsonUtil.quote(createdAt)
                    + "}";
        }

        public String toPersistJson() {
            return "{"
                    + "\"id\":" + JsonUtil.quote(id) + ","
                    + "\"name\":" + JsonUtil.quote(name) + ","
                    + "\"email\":" + JsonUtil.quote(email) + ","
                    + "\"passwordHash\":" + JsonUtil.quote(passwordHash) + ","
                    + "\"avatarColor\":" + JsonUtil.quote(avatarColor) + ","
                    + "\"createdAt\":" + JsonUtil.quote(createdAt)
                    + "}";
        }
    }

    public static final class TabGroup {
        public String id;
        public String name;
        public String color;
        public boolean collapsed;

        public TabGroup(String id, String name, String color, boolean collapsed) {
            this.id = id;
            this.name = name;
            this.color = color;
            this.collapsed = collapsed;
        }

        public String toJson() {
            return "{"
                    + "\"id\":" + JsonUtil.quote(id) + ","
                    + "\"name\":" + JsonUtil.quote(name) + ","
                    + "\"color\":" + JsonUtil.quote(color) + ","
                    + "\"collapsed\":" + collapsed
                    + "}";
        }
    }

    public static final class CategoryTab {
        public String id;
        public String name;
        public String description;
        public String groupId;
        public boolean custom;

        public CategoryTab(String id, String name, String description, String groupId, boolean custom) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.groupId = groupId == null ? "" : groupId;
            this.custom = custom;
        }

        public String toJson() {
            return "{"
                    + "\"id\":" + JsonUtil.quote(id) + ","
                    + "\"name\":" + JsonUtil.quote(name) + ","
                    + "\"description\":" + JsonUtil.quote(description) + ","
                    + "\"groupId\":" + JsonUtil.quote(groupId) + ","
                    + "\"custom\":" + custom
                    + "}";
        }
    }

    public static final class MediaCard {
        public final String id;
        public String title;
        public List<String> alternateTitles;
        public String category;
        public String status;
        public int progressCurrent;
        public int progressTotal;
        public String unitLabel;
        public double rating;
        public int year;
        public String posterUrl;
        public String synopsis;
        public String notes;
        public boolean favorite;
        public boolean upNext;

        public MediaCard(
                String id, String title, List<String> alternateTitles, String category, String status,
                int progressCurrent, int progressTotal, String unitLabel, double rating, int year,
                String posterUrl, String synopsis, String notes, boolean favorite, boolean upNext) {
            this.id = id;
            this.title = title;
            this.alternateTitles = new ArrayList<>(alternateTitles);
            this.category = category;
            this.status = status;
            this.progressCurrent = progressCurrent;
            this.progressTotal = progressTotal;
            this.unitLabel = unitLabel;
            this.rating = rating;
            this.year = year;
            this.posterUrl = posterUrl;
            this.synopsis = synopsis;
            this.notes = notes == null ? "" : notes;
            this.favorite = favorite;
            this.upNext = upNext;
        }

        public String toJson() {
            return "{"
                    + "\"id\":" + JsonUtil.quote(id) + ","
                    + "\"title\":" + JsonUtil.quote(title) + ","
                    + "\"alternateTitles\":" + JsonUtil.stringifyStringArray(alternateTitles) + ","
                    + "\"category\":" + JsonUtil.quote(category) + ","
                    + "\"status\":" + JsonUtil.quote(status) + ","
                    + "\"progressCurrent\":" + progressCurrent + ","
                    + "\"progressTotal\":" + progressTotal + ","
                    + "\"unitLabel\":" + JsonUtil.quote(unitLabel) + ","
                    + "\"rating\":" + rating + ","
                    + "\"year\":" + year + ","
                    + "\"posterUrl\":" + JsonUtil.quote(posterUrl) + ","
                    + "\"synopsis\":" + JsonUtil.quote(synopsis) + ","
                    + "\"notes\":" + JsonUtil.quote(notes) + ","
                    + "\"favorite\":" + favorite + ","
                    + "\"upNext\":" + upNext
                    + "}";
        }
    }

    public static final class Workspace {
        public final String ownerId;
        public final List<TabGroup> tabGroups = new ArrayList<>();
        public final List<CategoryTab> tabs = new ArrayList<>();
        public String activeTabId = "tab-all";
        public final Map<String, MediaCard> cardsById = new LinkedHashMap<>();
        private int nextCardCounter = 20;

        public Workspace(String ownerId) {
            this.ownerId = ownerId;
        }

        public String nextCardId() {
            return "card-" + (nextCardCounter++);
        }

        public String toJson() {
            StringBuilder g = new StringBuilder("[");
            for (int i = 0; i < tabGroups.size(); i++) {
                if (i > 0) g.append(",");
                g.append(tabGroups.get(i).toJson());
            }
            g.append("]");

            StringBuilder t = new StringBuilder("[");
            for (int i = 0; i < tabs.size(); i++) {
                if (i > 0) t.append(",");
                t.append(tabs.get(i).toJson());
            }
            t.append("]");

            StringBuilder c = new StringBuilder("[");
            int idx = 0;
            for (MediaCard card : cardsById.values()) {
                if (idx++ > 0) c.append(",");
                c.append(card.toJson());
            }
            c.append("]");

            return "{"
                    + "\"ownerId\":" + JsonUtil.quote(ownerId) + ","
                    + "\"activeTabId\":" + JsonUtil.quote(activeTabId) + ","
                    + "\"tabGroups\":" + g + ","
                    + "\"tabs\":" + t + ","
                    + "\"cards\":" + c
                    + "}";
        }
    }

    public static final class Database {
        private static final Path DB_PATH = Paths.get("backend", "data", "wishink-db.json");
        public final Map<String, UserAccount> usersByEmail = new LinkedHashMap<>();
        public final Map<String, UserAccount> usersById = new LinkedHashMap<>();
        public final Map<String, String> sessions = new LinkedHashMap<>();
        public final Map<String, Workspace> workspaces = new LinkedHashMap<>();

        public Database() {
            loadOrSeed();
        }

        public synchronized Workspace getWorkspace(String userId) {
            String key = (userId == null || userId.isBlank()) ? "guest" : userId;
            return workspaces.computeIfAbsent(key, Database::createSeededWorkspace);
        }

        public synchronized void save() {
            try {
                Files.createDirectories(DB_PATH.getParent());
                StringBuilder usersJson = new StringBuilder("[");
                int ui = 0;
                for (UserAccount u : usersById.values()) {
                    if (ui++ > 0) usersJson.append(",");
                    usersJson.append(u.toPersistJson());
                }
                usersJson.append("]");

                StringBuilder sessJson = new StringBuilder("{");
                int si = 0;
                for (Map.Entry<String, String> e : sessions.entrySet()) {
                    if (si++ > 0) sessJson.append(",");
                    sessJson.append(JsonUtil.quote(e.getKey())).append(":").append(JsonUtil.quote(e.getValue()));
                }
                sessJson.append("}");

                StringBuilder wsJson = new StringBuilder("{");
                int wi = 0;
                for (Map.Entry<String, Workspace> e : workspaces.entrySet()) {
                    if (wi++ > 0) wsJson.append(",");
                    wsJson.append(JsonUtil.quote(e.getKey())).append(":").append(e.getValue().toJson());
                }
                wsJson.append("}");

                String full = "{"
                        + "\"users\":" + usersJson + ","
                        + "\"sessions\":" + sessJson + ","
                        + "\"workspaces\":" + wsJson
                        + "}";
                Files.writeString(DB_PATH, full, StandardCharsets.UTF_8);
            } catch (IOException e) {
                System.err.println("Warning: could not save wishink-db.json: " + e.getMessage());
            }
        }

        @SuppressWarnings("unchecked")
        private void loadOrSeed() {
            if (Files.exists(DB_PATH)) {
                try {
                    String raw = Files.readString(DB_PATH, StandardCharsets.UTF_8);
                    Map<String, Object> root = JsonUtil.parseObject(raw);
                    for (Object uObj : JsonUtil.asList(root, "users")) {
                        Map<String, Object> m = (Map<String, Object>) uObj;
                        UserAccount ua = new UserAccount(
                                JsonUtil.asString(m, "id", ""),
                                JsonUtil.asString(m, "name", ""),
                                JsonUtil.asString(m, "email", ""),
                                JsonUtil.asString(m, "passwordHash", ""),
                                JsonUtil.asString(m, "avatarColor", "#75965C"),
                                JsonUtil.asString(m, "createdAt", Instant.now().toString())
                        );
                        usersById.put(ua.id, ua);
                        usersByEmail.put(ua.email.toLowerCase(), ua);
                    }
                    Map<String, Object> sessMap = JsonUtil.asMap(root, "sessions");
                    for (Map.Entry<String, Object> e : sessMap.entrySet()) {
                        sessions.put(e.getKey(), String.valueOf(e.getValue()));
                    }
                    Map<String, Object> wsMap = JsonUtil.asMap(root, "workspaces");
                    for (Map.Entry<String, Object> e : wsMap.entrySet()) {
                        workspaces.put(e.getKey(), hydrateWorkspace(e.getKey(), (Map<String, Object>) e.getValue()));
                    }
                    if (!workspaces.containsKey("guest")) {
                        workspaces.put("guest", createSeededWorkspace("guest"));
                    }
                    return;
                } catch (Exception ex) {
                    System.err.println("Warning: failed to load DB, seeding fresh: " + ex.getMessage());
                }
            }
            workspaces.put("guest", createSeededWorkspace("guest"));
            save();
        }

        @SuppressWarnings("unchecked")
        private Workspace hydrateWorkspace(String ownerId, Map<String, Object> m) {
            Workspace ws = new Workspace(ownerId);
            ws.activeTabId = JsonUtil.asString(m, "activeTabId", "tab-all");

            for (Object gObj : JsonUtil.asList(m, "tabGroups")) {
                Map<String, Object> gm = (Map<String, Object>) gObj;
                ws.tabGroups.add(new TabGroup(
                        JsonUtil.asString(gm, "id", ""),
                        JsonUtil.asString(gm, "name", "Group"),
                        JsonUtil.asString(gm, "color", "#75965C"),
                        JsonUtil.asBoolean(gm, "collapsed", false)
                ));
            }
            for (Object tObj : JsonUtil.asList(m, "tabs")) {
                Map<String, Object> tm = (Map<String, Object>) tObj;
                ws.tabs.add(new CategoryTab(
                        JsonUtil.asString(tm, "id", ""),
                        JsonUtil.asString(tm, "name", "Custom"),
                        JsonUtil.asString(tm, "description", ""),
                        JsonUtil.asString(tm, "groupId", ""),
                        JsonUtil.asBoolean(tm, "custom", false)
                ));
            }
            for (Object cObj : JsonUtil.asList(m, "cards")) {
                Map<String, Object> cm = (Map<String, Object>) cObj;
                MediaCard card = new MediaCard(
                        JsonUtil.asString(cm, "id", ws.nextCardId()),
                        JsonUtil.asString(cm, "title", ""),
                        JsonUtil.asStringList(cm, "alternateTitles"),
                        JsonUtil.asString(cm, "category", "K-Drama"),
                        JsonUtil.asString(cm, "status", "Plan to Watch"),
                        JsonUtil.asInt(cm, "progressCurrent", 0),
                        JsonUtil.asInt(cm, "progressTotal", 16),
                        JsonUtil.asString(cm, "unitLabel", "Ep"),
                        JsonUtil.asDouble(cm, "rating", 4.5),
                        JsonUtil.asInt(cm, "year", 2024),
                        JsonUtil.asString(cm, "posterUrl", ""),
                        JsonUtil.asString(cm, "synopsis", ""),
                        JsonUtil.asString(cm, "notes", ""),
                        JsonUtil.asBoolean(cm, "favorite", false),
                        JsonUtil.asBoolean(cm, "upNext", false)
                );
                ws.cardsById.put(card.id, card);
            }
            return ws;
        }

        public static String hashPassword(String raw) {
            try {
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                byte[] digest = md.digest(("wishInkSalt:" + raw).getBytes(StandardCharsets.UTF_8));
                return Base64.getEncoder().encodeToString(digest);
            } catch (Exception e) {
                return Integer.toHexString(raw.hashCode());
            }
        }

        public static String newToken() {
            return UUID.randomUUID().toString().replace("-", "");
        }

        public static Workspace createSeededWorkspace(String ownerId) {
            Workspace ws = new Workspace(ownerId);

            ws.tabs.add(new CategoryTab("tab-all", "All", "Complete personal media shelf across every region", "", false));
            ws.tabs.add(new CategoryTab("tab-kdrama", "K-Drama", "Korean television dramas & historical epics", "", false));
            ws.tabs.add(new CategoryTab("tab-cdrama", "C-Drama", "Xianxia, wuxia & modern Chinese serials", "", false));
            ws.tabs.add(new CategoryTab("tab-jdrama", "J-Drama", "Atmospheric Japanese series", "", false));
            ws.tabs.add(new CategoryTab("tab-thai", "Thai Drama", "Thai romance, action & thriller series", "", false));
            ws.tabs.add(new CategoryTab("tab-anime", "Anime", "Japanese animated serials & feature films", "", false));
            ws.tabs.add(new CategoryTab("tab-manhwa", "Manhwa", "Korean webtoons & vertical comics", "", false));
            ws.tabs.add(new CategoryTab("tab-american", "American", "Prestige US television & limited series", "", false));
            ws.activeTabId = "tab-all";

            return ws;
        }
    }
}
