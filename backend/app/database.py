import os
import ssl
from dotenv import load_dotenv
from sqlalchemy import create_engine

load_dotenv()

engine = create_engine(
    os.environ["DATABASE_URL"],
    connect_args={"ssl_context": ssl.create_default_context()},
    pool_pre_ping=True,
)