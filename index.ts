import { Queue, Worker, QueueEvents } from "bullmq";

// redis
const connection = {
    host: "127.0.0.1",
    port: 6379,
};


// Producer: Add a job
const queueName = "Paint";
const queue = new Queue(queueName);


async function produceJob() {
    const job1 = await queue.add("paintJob", { color: "blue" });
    console.log(`Job added with id ${job1.id}`);
    const job2 = await queue.add("paintJob", { color: "green" });
    console.log(`Job added with id ${job2.id}`);
}

produceJob();

// Worker: Process jobs
const worker = new Worker(queueName, async job => {
    for (let i = 0; i <= 100; i += 20) {
        await job.updateProgress(i);
        await new Promise(r => setTimeout(r, 100)); // simulate work
    }
    return `Painted with color ${job.data.color}`;
},
    { connection }
);

// Event listeners (your original code)
const queueEvents = new QueueEvents(queueName);

queueEvents.on("completed", (jobId, result) => {
    console.log(`Job ${jobId} completed: ${result}`);
});

queueEvents.on("failed", (jobId, err) => {
    console.log(`Job ${jobId} failed: ${err.message}`);
});

queueEvents.on("progress", (e: { jobId: string; data: number }) => {
    console.log(`Job ${e.jobId} progress: ${e.data}`);
});
