import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { SyncService } from './sync.service';
import { randomUUID } from 'crypto';
import { scoreIdea } from './scoring/scoring.engine';
@Injectable()
export class AdminService {
  constructor(private db: PrismaService, private sync: SyncService) {}
  members() { return this.db.member.findMany({ orderBy: { name: 'asc' } }); }
  updateMember(id: string, data: any) { return this.db.member.update({ where: { id }, data }); }
  async repositories() { const rows = await this.db.repository.findMany({ orderBy: { name: 'asc' } }); return rows.map(row => ({ ...row, githubRepoId: row.githubRepoId.toString() })); }
  async hardDeleteRepository(id: string) {
    const repository = await this.db.repository.findUnique({ where: { id }, select: { id: true, fullName: true, isAvailable: true } });
    if (!repository) throw new NotFoundException('Repository not found.');
    if (repository.isAvailable) throw new BadRequestException('Only disabled repositories can be permanently deleted.');
    const contributionsDeleted = await this.db.$transaction(async transaction => {
      const deleted = await transaction.contribution.deleteMany({ where: { repositoryId: id } });
      await transaction.repository.delete({ where: { id } });
      return deleted.count;
    });
    return { deleted: true, repository: repository.fullName, contributionsDeleted };
  }
  logs() { return this.db.syncLog.findMany({ orderBy: { executedAt: 'desc' }, take: 100 }); }
  trigger(scope: 'organization' | 'personal' | 'all' = 'all', full = false) { const trigger = scope === 'organization' ? 'ADMIN_ORGANIZATION' : scope === 'personal' ? 'ADMIN_PERSONAL' : 'ADMIN_FULL'; return this.sync.run(trigger, full, undefined, scope); }
  triggerRepository(id: string, full = false) { return this.sync.run('ADMIN_MANUAL', full, id, 'all').then(result => ({ ...result, repositoryId: id })); }
  async ideas(status?: string) { const rows = await this.db.contribution.findMany({ where: { type: 'IDEA', ...(status ? { ideaStatus: status as any } : {}) }, include: { member: true, repository: true }, orderBy: { occurredAt: 'desc' } }); return rows.map(row => ({ ...row, repository: { ...row.repository, githubRepoId: row.repository.githubRepoId.toString() } })); }
  async createIdea(data: any) { const [member, repository] = await Promise.all([this.db.member.findUnique({ where: { id: data.memberId } }), this.db.repository.findUnique({ where: { id: data.repositoryId } })]); if (!member || !member.isActive) throw new BadRequestException('The selected member is not an active synchronized GitHub member.'); if (!repository) throw new BadRequestException('The selected project does not exist.'); const ideaStatus = data.ideaStatus || 'PENDING_REVIEW'; const ideaAdoption = data.ideaAdoption || 'PROPOSED'; return this.db.contribution.create({ data: { externalId: `idea_${randomUUID()}`, type: 'IDEA', title: data.title.trim(), description: data.description.trim(), url: data.referenceUrl || null, referenceUrl: data.referenceUrl || null, basePoints: ideaStatus === 'APPROVED' ? scoreIdea(ideaAdoption) : 0, totalPoints: ideaStatus === 'APPROVED' ? scoreIdea(ideaAdoption) : 0, ideaScore: ideaStatus === 'APPROVED' ? scoreIdea(ideaAdoption) : 0, ideaStatus, ideaAdoption, reviewNote: data.reviewNote || null, reviewedAt: ideaStatus === 'APPROVED' || ideaStatus === 'REJECTED' || ideaStatus === 'VOID' ? new Date() : null, reviewedBy: ideaStatus === 'APPROVED' || ideaStatus === 'REJECTED' || ideaStatus === 'VOID' ? 'admin' : null, occurredAt: data.occurredAt ? new Date(data.occurredAt) : new Date(), memberId: member.id, repositoryId: repository.id } }); }
  async updateIdea(id: string, data: any) { const current = await this.db.contribution.findFirst({ where: { id, type: 'IDEA' } }); if (!current) throw new NotFoundException('Idea contribution not found.'); const ideaStatus = data.ideaStatus || current.ideaStatus || 'PENDING_REVIEW'; const ideaAdoption = data.ideaAdoption || current.ideaAdoption || 'PROPOSED'; const approved = ideaStatus === 'APPROVED'; return this.db.contribution.update({ where: { id }, data: { ...(data.title === undefined ? {} : { title: data.title.trim() }), ...(data.description === undefined ? {} : { description: data.description.trim() }), ...(data.memberId === undefined ? {} : { memberId: data.memberId }), ...(data.repositoryId === undefined ? {} : { repositoryId: data.repositoryId }), ...(data.referenceUrl === undefined ? {} : { url: data.referenceUrl || null, referenceUrl: data.referenceUrl || null }), ...(data.occurredAt === undefined ? {} : { occurredAt: new Date(data.occurredAt) }), ideaStatus, ideaAdoption, ideaScore: approved ? scoreIdea(ideaAdoption) : 0, basePoints: approved ? scoreIdea(ideaAdoption) : 0, totalPoints: approved ? scoreIdea(ideaAdoption) : 0, ...(data.reviewNote === undefined ? {} : { reviewNote: data.reviewNote || null }), reviewedAt: ideaStatus === 'APPROVED' || ideaStatus === 'REJECTED' || ideaStatus === 'VOID' ? new Date() : current.reviewedAt, reviewedBy: ideaStatus === 'APPROVED' || ideaStatus === 'REJECTED' || ideaStatus === 'VOID' ? 'admin' : current.reviewedBy } }); }
  voidIdea(id: string, note?: string) { return this.updateIdea(id, { ideaStatus: 'VOID', reviewNote: note || 'Voided by administrator.' }); }
}
