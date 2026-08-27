from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)

def custom_exception_handler(exc, context):
    """
    Custom exception handler for REST framework.
    """
    response = exception_handler(exc, context)
    
    if response is not None:
        # Log the error
        logger.error(f"Error: {exc}")
        
        # Customize error response structure
        if isinstance(response.data, dict):
            error_messages = []
            for field, errors in response.data.items():
                if isinstance(errors, list):
                    for error in errors:
                        if isinstance(error, dict):
                            error_messages.append({
                                'field': field,
                                'message': str(error)
                            })
                        else:
                            error_messages.append({
                                'field': field,
                                'message': str(error)
                            })
                else:
                    error_messages.append({
                        'field': field,
                        'message': str(errors)
                    })
            
            return Response({
                'success': False,
                'errors': error_messages,
                'detail': response.data.get('detail', None)
            }, status=response.status_code)
    
    return response