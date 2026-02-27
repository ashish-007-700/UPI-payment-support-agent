from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from models.dispute_model import collection as dispute_collection
from services.verification_service import verify_dispute

scheduler = BackgroundScheduler()
scheduler_started = False


def check_pending_disputes():
    print(" Checking pending disputes...")

    try:
        pending_disputes = list(
            dispute_collection.find({"status": "PENDING_VERIFICATION"})
        )

        if not pending_disputes:
            print(" No pending disputes found.")
            return

        for dispute in pending_disputes:
            transaction_id = dispute["transaction_id"]

            #  Mark as IN_PROGRESS BEFORE verification
            dispute_collection.update_one(
            {"transaction_id": transaction_id},
            {"$set": {"status": "IN_PROGRESS"}}
            )

            print(f" Auto verifying dispute for {transaction_id}")

            verify_dispute(transaction_id)

    except Exception as e:
        print(" Error in auto verifier:", str(e))


def start_scheduler():
    global scheduler_started

    if scheduler_started:
        return False

    scheduler.add_job(
        check_pending_disputes,
        trigger=IntervalTrigger(seconds=10),
        id="auto_verifier_job",
        replace_existing=True
    )

    if not scheduler.running:
        scheduler.start()

    scheduler_started = True
    print(" Scheduler started...")

    return True