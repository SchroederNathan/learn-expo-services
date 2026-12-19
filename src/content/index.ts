import type { Lesson, Topic, TopicSlug } from '@/content/schema';
import foundations from '@/content/topics/foundations';
import build from '@/content/topics/build';
import update from '@/content/topics/update';
import fingerprint from '@/content/topics/fingerprint';
import repack from '@/content/topics/repack';
import workflows from '@/content/topics/workflows';
import testingAndDevices from '@/content/topics/testing-and-devices';
import submitAndStores from '@/content/topics/submit-and-stores';
import environmentVariables from '@/content/topics/environment-variables';
import hosting from '@/content/topics/hosting';
import monitoring from '@/content/topics/monitoring';
import developerTools from '@/content/topics/developer-tools';
import advanced from '@/content/topics/advanced';

export const topics: Topic[] = [foundations, build, update, fingerprint, repack, workflows, testingAndDevices, submitAndStores, environmentVariables, hosting, monitoring, developerTools, advanced];

const topicsBySlug = new Map(topics.map((topic) => [topic.slug, topic]));

export function getTopic(slug: string): Topic | undefined {
  return topicsBySlug.get(slug as TopicSlug);
}

export function getLesson(topicSlug: string, lessonSlug: string): Lesson | undefined {
  return getTopic(topicSlug)?.lessons.find((lesson) => lesson.slug === lessonSlug);
}
