// Speech-to-text and text-to-speech via OpenAI or Groq hosted APIs.
import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';
import { config } from './config';

export async function transcribe(filePath: string): Promise<string> {
  const groq = config.provider === 'groq';
  const form = new FormData();
  form.append('model', config.speech.sttModel);
  form.append('file', fs.createReadStream(filePath));
  const baseUrl = groq ? config.groq.baseUrl : config.openai.baseUrl;
  const apiKey = groq ? config.groq.apiKey : config.openai.apiKey;
  const res = await axios.post(`${baseUrl}/audio/transcriptions`, form, {
    headers: { ...form.getHeaders(), Authorization: `Bearer ${apiKey}` },
    maxBodyLength: Infinity,
  });
  return res.data.text;
}

export async function synthesize(text: string): Promise<Buffer> {
  const groq = config.provider === 'groq';
  const baseUrl = groq ? config.groq.baseUrl : config.openai.baseUrl;
  const apiKey = groq ? config.groq.apiKey : config.openai.apiKey;
  const res = await axios.post(`${baseUrl}/audio/speech`, {
    model: config.speech.ttsModel,
    input: text,
    voice: config.speech.ttsVoice,
    response_format: groq ? 'wav' : 'mp3',
    speed: 1.0,
  }, {
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    responseType: 'arraybuffer',
  });
  return Buffer.from(res.data);
}
