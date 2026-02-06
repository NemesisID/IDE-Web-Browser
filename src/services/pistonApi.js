/**
 * Piston API Service
 * 
 * Executes code remotely using the Piston API (https://emkc.org/api/v2/piston)
 * Supports: PHP, Python, JavaScript (Node.js)
 */

const PISTON_API_URL = 'https://emkc.org/api/v2/piston';

// Language versions (Piston uses specific versions)
const LANGUAGE_VERSIONS = {
    php: '8.2.3',
    python: '3.10.0',
    javascript: '18.15.0',
};

/**
 * Execute code using Piston API
 * @param {string} language - Programming language (php, python, javascript)
 * @param {string} code - Source code to execute
 * @param {string} filename - Original filename for reference
 * @returns {Promise<{stdout: string, stderr: string, code: number, signal: string|null}>}
 */
export const executeCode = async (language, code, filename = 'main') => {
    const version = LANGUAGE_VERSIONS[language];

    if (!version) {
        throw new Error(`Unsupported language: ${language}`);
    }

    // Get proper file extension for Piston
    const extMap = {
        php: 'php',
        python: 'py',
        javascript: 'js',
    };

    const payload = {
        language: language,
        version: version,
        files: [
            {
                name: `${filename}.${extMap[language]}`,
                content: code,
            },
        ],
        stdin: '',
        args: [],
        compile_timeout: 10000,
        run_timeout: 10000,
    };

    try {
        const response = await fetch(`${PISTON_API_URL}/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`Piston API error: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();

        // Extract run results
        const run = result.run || {};

        return {
            stdout: run.stdout || '',
            stderr: run.stderr || '',
            code: run.code || 0,
            signal: run.signal || null,
            language: result.language,
            version: result.version,
        };
    } catch (error) {
        console.error('Piston API execution error:', error);
        throw error;
    }
};

/**
 * Get available runtimes from Piston API
 * @returns {Promise<Array>}
 */
export const getRuntimes = async () => {
    try {
        const response = await fetch(`${PISTON_API_URL}/runtimes`);

        if (!response.ok) {
            throw new Error(`Failed to fetch runtimes: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Failed to fetch Piston runtimes:', error);
        throw error;
    }
};

export default {
    executeCode,
    getRuntimes,
};
