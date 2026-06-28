from django.http import JsonResponse


def api_root(request):
    """API 根路径 — 返回状态信息"""
    return JsonResponse({
        'status': 'ok',
        'message': 'See-Share API 服务运行中',
    })
