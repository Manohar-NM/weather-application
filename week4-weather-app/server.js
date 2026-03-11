const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = 4173;

const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

function resolvePath(requestUrl) {
    const rawPath = decodeURIComponent(requestUrl.split("?")[0]);
    const normalized = rawPath === "/" ? "/index.html" : rawPath;
    const filePath = path.normalize(path.join(root, normalized));
    if (!filePath.startsWith(root)) {
        return null;
    }
    return filePath;
}

http.createServer((req, res) => {
    const filePath = resolvePath(req.url || "/");
    if (!filePath) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    fs.readFile(filePath, (error, data) => {
        if (error) {
            res.writeHead(error.code === "ENOENT" ? 404 : 500, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end(error.code === "ENOENT" ? "Not Found" : "Server Error");
            return;
        }

        const extension = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            "Content-Type": contentTypes[extension] || "application/octet-stream"
        });
        res.end(data);
    });
}).listen(port, "127.0.0.1");
