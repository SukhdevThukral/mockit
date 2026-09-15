import express from "express";
import { ParsedType } from "./parser";
import { generateMany } from "./generator";

export function startServer(types: ParsedType[], port: number, count: number) {
    const app = express();

    const cache = new Map<string, any[]>();

    for (const type of types) {
        const route = type.name.toLowerCase();
        const data = generateMany(type.shape, count);
        cache.set(route, data);
    }

    for (const [route, data] of cache.entries()) {
        // GET /post
        app.get(`/${route}`, (_req, res) => {
            res.json(data);
        });

        // GET /post/0, /post/1, /post/2, etc.
        app.get(`/${route}/:index`, (req, res) => {
            const index = Number(req.params.index);

            if (
                !Number.isInteger(index) ||
                index < 0 ||
                index >= data.length
            ) {
                res.status(404).json({
                    error: `No ${route} at index ${req.params.index}`
                });
                return;
            }

            res.json(data[index]);
        });
    }

    app.get("/", (_req, res) => {
        res.json({
            message: "TYPEMOCK-API IS RUNNING!",
            endpoints: Array.from(cache.keys()).map((route) => `/${route}`),
        });
    });

    tryListen(app, port, cache);
}

function tryListen(
    app: express.Express,
    port: number,
    cache: Map<string, any[]>,
    attempt = 0
) {
    const server = app.listen(port, () => {
        console.log(`\nTypeMock API running at http://localhost:${port}\n`);

        console.log("Available endpoints:");

        for (const route of cache.keys()) {
            console.log(`   GET http://localhost:${port}/${route}`);
            console.log(`   GET http://localhost:${port}/${route}/:index`);
        }

        console.log("");
        console.log("Note: :index is a placeholder. Replace it with the item index (e.g. 0, 1, 2).");
    });

    server.on("error", (err: NodeJS.ErrnoException) => {
        if (err.code === "EADDRINUSE" && attempt < 10) {
            console.log(`Port ${port} is busy, trying ${port + 1}...`);
            tryListen(app, port + 1, cache, attempt + 1);
        } else {
            console.error(`\nFailed to start server: ${err.message}\n`);
            process.exit(1);
        }
    });
}