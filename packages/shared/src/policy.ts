import { Role } from './enums.js';

export interface PolicyActor {
  id: string;
  role: Role;
}

export type PolicyAction =
  | 'gig:create'
  | 'gig:read'
  | 'gig:update'
  | 'gig:publish'
  | 'gig:delete'
  | 'gig:view_applicants'
  | 'application:create'
  | 'application:read'
  | 'application:withdraw'
  | 'application:submit_work'
  | 'application:transition'
  | 'submission:download'
  | 'payout:read'
  | 'rating:create'
  | 'report:create'
  | 'admin:moderate'
  | 'admin:verify_employer'
  | 'admin:resolve_dispute';

export interface PolicyResource {
  ownerId?: string;
  employerId?: string;
  studentId?: string;
  gigStatus?: string;
  employerVerified?: boolean;
  teamMemberIds?: readonly string[];
}

/**
 * Single reusable authorization policy layer (RBAC + object-level ownership checks).
 * Always call this on the API to prevent IDOR.
 */
export function can(
  actor: PolicyActor | null | undefined,
  action: PolicyAction,
  resource: PolicyResource = {},
): boolean {
  if (!actor) {
    return action === 'gig:read' && resource.gigStatus === 'PUBLISHED';
  }

  if (actor.role === 'ADMIN') {
    return true;
  }

  switch (action) {
    case 'admin:moderate':
    case 'admin:verify_employer':
    case 'admin:resolve_dispute':
      return false;

    case 'gig:create':
      return actor.role === 'EMPLOYER';

    case 'gig:read':
      if (resource.gigStatus === 'PUBLISHED') return true;
      return actor.role === 'EMPLOYER' && resource.employerId === actor.id;

    case 'gig:update':
    case 'gig:delete':
    case 'gig:view_applicants':
      return actor.role === 'EMPLOYER' && resource.employerId === actor.id;

    case 'gig:publish':
      return (
        actor.role === 'EMPLOYER' &&
        resource.employerId === actor.id &&
        resource.employerVerified === true
      );

    case 'application:create':
      return actor.role === 'STUDENT';

    case 'application:read': {
      if (actor.role === 'STUDENT') {
        return (
          resource.studentId === actor.id ||
          (resource.teamMemberIds?.includes(actor.id) ?? false)
        );
      }
      if (actor.role === 'EMPLOYER') {
        return resource.employerId === actor.id;
      }
      return false;
    }

    case 'application:withdraw':
    case 'application:submit_work':
      return actor.role === 'STUDENT' && resource.studentId === actor.id;

    case 'application:transition':
      return (
        (actor.role === 'EMPLOYER' && resource.employerId === actor.id) ||
        (actor.role === 'STUDENT' && resource.studentId === actor.id)
      );

    case 'submission:download':
      return (
        (actor.role === 'STUDENT' && resource.studentId === actor.id) ||
        (actor.role === 'EMPLOYER' && resource.employerId === actor.id)
      );

    case 'payout:read':
      return actor.role === 'STUDENT' && resource.studentId === actor.id;

    case 'rating:create':
      return (
        (actor.role === 'STUDENT' && resource.studentId === actor.id) ||
        (actor.role === 'EMPLOYER' && resource.employerId === actor.id)
      );

    case 'report:create':
      return actor.role === 'STUDENT' || actor.role === 'EMPLOYER';

    default:
      return false;
  }
}
