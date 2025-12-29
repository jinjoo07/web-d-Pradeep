// 1. Configuration - Put your actual keys here
const KEYS = {
    openai: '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',    // Paste your OpenAI key here
    stability: 'sk-DSAfV5USVDDmPFomI62ufdZNDPpDtt3uYurrOexH7pAAgu0z'      // Paste your Stability key here
};

// 2. DOM Elements
const genBtn = document.getElementById('generateBtn');
const promptInput = document.getElementById('promptInput');
const modelSelect = document.getElementById('modelSelect');
const canvas = document.getElementById('canvas');
const placeholder = document.getElementById('placeholder');

// 3. Main Function
async function generateArt() {
    const prompt = promptInput.value.trim();
    const model = modelSelect.value;

    if (!prompt) {
        shakeElement(promptInput);
        return;
    }

    setLoading(true);

    try {
        let imageData;
        if (model === 'openai') {
            imageData = await fetchOpenAI(prompt);
        } else {
            imageData = await fetchStability(prompt);
        }
        
        renderImage(imageData);
    } catch (error) {
        console.error("API Error:", error);
        alert("Manifestation Failed: " + error.message);
    } finally {
        setLoading(false);
    }
}

// 4. API Adapters
async function fetchOpenAI(prompt) {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${KEYS.openai}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "dall-e-3",
            prompt: prompt,
            n: 1,
            size: "1024x1024"
        })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);
    return data.data[0].url;
}

async function fetchStability(prompt) {
    const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${KEYS.stability}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            text_prompts: [{ text: prompt }],
            cfg_scale: 7,
            samples: 1,
            steps: 30
        })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return `data:image/png;base64,${data.artifacts[0].base64}`;
}

// 5. UI Helpers
function setLoading(isLoading) {
    genBtn.disabled = isLoading;
    const btnText = genBtn.querySelector('.btn-text');
    const loader = genBtn.querySelector('.btn-loader');
    
    if (isLoading) {
        btnText.style.opacity = '0';
        loader.classList.remove('hidden');
        placeholder.innerHTML = '<div class="loader-ring"></div><p>Dreaming...</p>';
    } else {
        btnText.style.opacity = '1';
        loader.classList.add('hidden');
    }
}

function renderImage(source) {
    canvas.innerHTML = `
        <img src="${source}" alt="AI Art">
        <a href="${source}" download="my-ai-art.png" class="download-overlay" id="dlLink">Download PNG</a>
    `;
    
    // Fix for cross-origin OpenAI links
    document.getElementById('dlLink').addEventListener('click', async (e) => {
        if (source.startsWith('http')) {
            e.preventDefault();
            const res = await fetch(source);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'lucid-dream.png';
            a.click();
        }
    });
}

function shakeElement(el) {
    el.style.borderColor = 'red';
    setTimeout(() => el.style.borderColor = '', 500);
}

// 6. Event Listeners
genBtn.addEventListener('click', generateArt);