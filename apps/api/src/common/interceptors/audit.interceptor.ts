import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { DataSource } from 'typeorm';
import { AuditLog } from '../../entities';
import { AuditAction } from '@sat/shared';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private dataSource: DataSource) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const path = request.route?.path || request.url;
    const userId = request.user?.sub;

    // Only log CUD operations
    if (method === 'GET') return next.handle();

    // Determine entity type and action from the route
    const entityType = this.getEntityType(path);
    if (!entityType) return next.handle();

    const action = this.getAction(method, path);
    if (!action) return next.handle();

    return next.handle().pipe(
      tap(async (responseData) => {
        try {
          const entityId = responseData?.id || request.params?.id || 'unknown';
          const auditRepo = this.dataSource.getRepository(AuditLog);

          await auditRepo.save(auditRepo.create({
            entityType,
            entityId: String(entityId),
            action,
            changes: {
              body: request.body,
              params: request.params,
            },
            userId,
            timestamp: new Date(),
            metadata: {},
          }));
        } catch (err) {
          console.error('Audit log error:', err);
        }
      }),
    );
  }

  private getEntityType(path: string): string | null {
    if (path.includes('/staff')) return 'staff';
    if (path.includes('/positions')) return 'position';
    if (path.includes('/assets') && path.includes('/assign')) return 'assignment';
    if (path.includes('/assets') && path.includes('/unassign')) return 'assignment';
    if (path.includes('/assets')) return 'asset';
    if (path.includes('/categories')) return 'category';
    if (path.includes('/tags')) return 'tag';
    if (path.includes('/users')) return 'user';
    if (path.includes('/import')) return 'import';
    return null;
  }

  private getAction(method: string, path: string): AuditAction | null {
    if (path.includes('/assign')) return AuditAction.ASSIGN;
    if (path.includes('/unassign')) return AuditAction.UNASSIGN;
    if (path.includes('/import')) return AuditAction.IMPORT;
    if (method === 'POST') return AuditAction.CREATE;
    if (method === 'PATCH' || method === 'PUT') return AuditAction.UPDATE;
    if (method === 'DELETE') return AuditAction.DELETE;
    return null;
  }
}
