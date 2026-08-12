#!/usr/bin/env node

import { Command } from "commander";
import { parseTypeFile } from "./parser";
import { startServer } from "./server";

const program = new Command();

program.name("mockit")
.description("Generate a realistic mock API straight from your TypeScript types :3")
.argument("<file>", "path to a .ts file containing exported interfaces/types")
.option("-p, --port <number>", "port to run the mock server on", "4000")
.option("-c, --count <number>", "how many fake records to generate per type", "20")
.action((file:string, options: {port:string; count: string}) => {
    try {
        console.log(`\nReading types from ${file}....`);
        const types = parseTypeFile(file);
        console.log(`Found ${types.length} type(s): ${types.map((t) => t.name).join(",")}`);
        startServer(types, Number(options.port), Number(options.count));
    } catch (err) {
        console.error(`\nError: ${(err as Error).message}`);
        process.exit(1);
    }
});

program.parse();