const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function checkApi() {
    try {
        const r = await fetch('http://localhost:3000/api/missions?dept=IT');
        const data = await r.json();
        console.log('--- MISSIONS FOR DEPT=IT ---');
        data.forEach(m => {
            console.log(`Title: "${m.title}" | Type: "${m.type}" | Status: "${m.status}"`);
        });

        const r2 = await fetch('http://localhost:3000/api/missions?dept=IT&type=project');
        const data2 = await r2.json();
        console.log('\n--- MISSIONS FOR DEPT=IT AND TYPE=PROJECT ---');
        data2.forEach(m => {
            console.log(`Title: "${m.title}" | Type: "${m.type}"`);
        });

    } catch (e) { console.error(e); }
}
checkApi();
