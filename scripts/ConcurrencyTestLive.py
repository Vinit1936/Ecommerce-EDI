import asyncio
import time

async def process_order(order_id):
    print(f"Order {order_id} started")

    # Simulate processing time
    await asyncio.sleep(2)

    print(f"Order {order_id} completed")
    return f"Order {order_id} - Success"


async def main():
    start = time.time()

    # Create 20 orders simultaneously
    tasks = [process_order(i) for i in range(1, 21)]

    results = await asyncio.gather(*tasks)

    end = time.time()

    print("\nAll orders processed!")
    print(f"Total orders: {len(results)}")
    print(f"Total time: {end - start:.2f} seconds")


asyncio.run(main())
