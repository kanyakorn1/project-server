const fs = require('fs');
const path = require('path');

const targetDir = 'c:\\project\\server';
const oldStr = 'mongodb://127.0.0.1:27017/projects-db';
const newStr = 'mongodb+srv://db_project:kanyakorn%402546@cluster0.3ibcyq2.mongodb.net/projects-db';

function walk(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                walk(fullPath);
            }
        } else if (file.endsWith('.js') || file.endsWith('.json')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes(oldStr)) {
                console.log(`Replacing in: ${fullPath}`);
                const newContent = content.split(oldStr).join(newStr);
                fs.writeFileSync(fullPath, newContent, 'utf8');
            }
        }
    });
}

walk(targetDir);
console.log('Done replacement.');
