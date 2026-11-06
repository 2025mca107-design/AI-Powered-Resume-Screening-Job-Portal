import os

import requests
from dotenv import load_dotenv

load_dotenv()


class JobsAcareClient:
    def __init__(self):
        self.base_url = str(
            os.getenv("JOBSACARE_API_URL", "").strip()
        ).rstrip("/")
        self.api_key = os.getenv("JOBSACARE_API_KEY", "")
        self.client_id = os.getenv("JOBSACARE_CLIENT_ID", "")
        self.client_secret = os.getenv("JOBSACARE_CLIENT_SECRET", "")

    def _headers(self):
        headers = {
            "Accept": "application/json",
            "Content-Type": "application/json",
        }

        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        if self.client_id:
            headers["X-Client-ID"] = self.client_id

        if self.client_secret:
            headers["X-Client-Secret"] = self.client_secret

        return headers

    def get_jobs(self, params=None):
        if not self.base_url:
            return {
                "success": False,
                "message": "JobsAcare API URL is not configured.",
                "jobs": [],
            }

        try:
            response = requests.get(
                f"{self.base_url}/jobs",
                headers=self._headers(),
                params=params or {},
                timeout=20,
            )
            response.raise_for_status()
            payload = response.json()
            return {
                "success": True,
                "jobs": payload,
            }
        except requests.RequestException as exc:
            return {
                "success": False,
                "message": str(exc),
                "jobs": [],
            }

    def get_job(self, job_id):
        if not self.base_url:
            return {
                "success": False,
                "message": "JobsAcare API URL is not configured.",
            }

        try:
            response = requests.get(
                f"{self.base_url}/jobs/{job_id}",
                headers=self._headers(),
                timeout=20,
            )
            response.raise_for_status()
            return {
                "success": True,
                "job": response.json(),
            }
        except requests.RequestException as exc:
            return {
                "success": False,
                "message": str(exc),
            }

    def apply_job(self, job_id, application_data):
        if not self.base_url:
            return {
                "success": False,
                "message": "JobsAcare API URL is not configured.",
            }

        try:
            response = requests.post(
                f"{self.base_url}/jobs/{job_id}/apply",
                headers=self._headers(),
                json=application_data,
                timeout=20,
            )
            response.raise_for_status()
            return {
                "success": True,
                "data": response.json(),
            }
        except requests.RequestException as exc:
            return {
                "success": False,
                "message": str(exc),
            }
