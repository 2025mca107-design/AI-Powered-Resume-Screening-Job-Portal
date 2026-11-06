from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .services import JobsAcareService


class JobsAcareSyncView(APIView):
    def post(self, request):
        service = JobsAcareService()
        result = service.sync_jobs(request.data)

        if not result["success"]:
            return Response(result, status=status.HTTP_502_BAD_GATEWAY)

        return Response(result, status=status.HTTP_200_OK)


class JobsAcareJobsView(APIView):
    def get(self, request):
        service = JobsAcareService()
        filters = {
            "search": request.GET.get("search", ""),
            "location": request.GET.get("location", ""),
        }
        jobs = service.get_local_jobs(filters)
        return Response(
            {"success": True, "count": len(jobs), "jobs": jobs},
            status=status.HTTP_200_OK,
        )


class JobsAcareJobView(APIView):
    def get(self, request, job_id):
        service = JobsAcareService()
        result = service.client.get_job(job_id)

        if not result["success"]:
            return Response(result, status=status.HTTP_502_BAD_GATEWAY)

        return Response(result, status=status.HTTP_200_OK)


class JobsAcareApplyView(APIView):
    def post(self, request, job_id):
        service = JobsAcareService()
        result = service.client.apply_job(job_id, request.data)

        if not result["success"]:
            return Response(result, status=status.HTTP_502_BAD_GATEWAY)

        return Response(result, status=status.HTTP_200_OK)
