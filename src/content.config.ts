import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Only http(s) links are accepted. Leave the list empty until a real URL is ready.
const link = z.object({ label: z.string().min(1), url: z.string().url().refine((value) => /^https?:\/\//i.test(value), 'Use an http or https URL') });
const common = { title: z.string().min(1), description: z.string().min(1), order: z.number().int().nonnegative().default(100), links: z.array(link).default([]), tags: z.array(z.string().min(1)).default([]) };
const projects = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/projects' }), schema: z.object({ ...common, volume: z.union([z.literal(1), z.literal(2), z.literal(3)]), status: z.string().min(1), tags: z.array(z.string()).default([]) }) });
const research = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/research' }), schema: z.object({ ...common, status: z.string().min(1) }) });
const experience = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/experience' }), schema: z.object({ ...common, period: z.string().min(1) }) });
const sections = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/sections' }), schema: z.object({ ...common }) });
export const collections = { projects, research, experience, sections };
