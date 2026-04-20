import * as json_props from './config/config.json';
import { parseReplayConfig } from './config/loadConfig';
import { ReplayOrchestrator } from './publishing/ReplayOrchestrator';
import * as fs from 'fs';

/**
 * Starts the replay of observations.
 */
async function main() {
    const config = parseReplayConfig(json_props);
    const replayOrchestrator = new ReplayOrchestrator(config);
    await replayOrchestrator.replay_observations();
}

main().then(() => {
    console.log(`Starting the replay of observations`);
    fs.appendFileSync('replayer-log.csv', `start_replayer,${new Date().getTime()}\n`);
});
