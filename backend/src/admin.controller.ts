import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import { Response } from "express";
import { AdminService } from "./admin.service";
import { PrismaService } from "./prisma.service";
import { periodRange } from "./date.util";
import {
  CreateIdeaDto,
  ReviewIdeaDto,
  UpdateIdeaDto,
  UpdateMemberDto,
} from "./admin.dto";

@Controller("api/admin")
export class AdminController {
  constructor(
    private admin: AdminService,
    private db: PrismaService,
  ) {}
  private guard(key?: string) {
    if (!key || key !== process.env.ADMIN_SECRET_KEY)
      throw new UnauthorizedException("Invalid admin key");
  }
  @Post("auth/verify") verify(@Headers("x-admin-key") key: string) {
    this.guard(key);
    return { valid: true };
  }
  @Post("sync") sync(
    @Headers("x-admin-key") key: string,
    @Query("fullBackfill") full?: string,
    @Query("source") source: "organization" | "personal" | "all" = "all",
  ) {
    this.guard(key);
    if (!["organization", "personal", "all"].includes(source))
      throw new BadRequestException("Invalid sync source.");
    return this.admin.trigger(source, full === "true");
  }
  @Get("sync-logs") logs(@Headers("x-admin-key") key: string) {
    this.guard(key);
    return this.admin.logs();
  }
  @Get("system-config") async config(@Headers("x-admin-key") key: string) {
    this.guard(key);
    const config = await this.db.systemConfig.upsert({
      where: { id: "default" },
      create: { id: "default", scoringWeights: {} },
      update: {},
    });
    return { ...config, orgName: process.env.GITHUB_ORG || config.orgName };
  }
  @Patch("system-config") updateConfig(
    @Headers("x-admin-key") key: string,
    @Body() body: any,
  ) {
    this.guard(key);
    return this.db.systemConfig.update({
      where: { id: "default" },
      data: {
        syncMorningCron: body.syncMorningCron,
        syncEveningCron: body.syncEveningCron,
        scoringWeights: body.scoringWeights,
      },
    });
  }
  @Get("members") members(@Headers("x-admin-key") key: string) {
    this.guard(key);
    return this.admin.members();
  }
  @Patch("members/:id") update(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
    @Body() body: UpdateMemberDto,
  ) {
    this.guard(key);
    return this.admin.updateMember(id, body);
  }
  @Get("repositories") repositories(@Headers("x-admin-key") key: string) {
    this.guard(key);
    return this.admin.repositories();
  }
  @Delete("repositories/:id") hardDeleteRepository(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
  ) {
    this.guard(key);
    return this.admin.hardDeleteRepository(id);
  }
  @Patch("repositories/:id") async repository(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
    @Body() body: any,
  ) {
    this.guard(key);
    const repository = await this.db.repository.findUniqueOrThrow({
      where: { id },
    });
    if (body.isTracked === true && !repository.isAvailable)
      throw new BadRequestException(
        "This repository is no longer available in the GitHub organization.",
      );
    return this.db.repository.update({
      where: { id },
      data: { isTracked: body.isTracked },
    });
  }
  @Post("repositories/:id/sync") repositorySync(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
    @Query("fullBackfill") full?: string,
  ) {
    this.guard(key);
    return this.admin.triggerRepository(id, full === "true");
  }
  @Get("ideas") ideas(
    @Headers("x-admin-key") key: string,
    @Query("status") status?: string,
  ) {
    this.guard(key);
    return this.admin.ideas(status);
  }
  @Post("ideas") createIdea(
    @Headers("x-admin-key") key: string,
    @Body() body: CreateIdeaDto,
  ) {
    this.guard(key);
    return this.admin.createIdea(body);
  }
  @Patch("ideas/:id") updateIdea(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
    @Body() body: UpdateIdeaDto,
  ) {
    this.guard(key);
    return this.admin.updateIdea(id, body);
  }
  @Post("ideas/:id/review") reviewIdea(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
    @Body() body: ReviewIdeaDto,
  ) {
    this.guard(key);
    return this.admin.reviewIdea(id, body);
  }
  @Delete("ideas/:id") deleteIdea(
    @Headers("x-admin-key") key: string,
    @Param("id") id: string,
  ) {
    this.guard(key);
    return this.admin.deleteIdea(id);
  }
  @Get("export/csv") async csv(
    @Headers("x-admin-key") key: string,
    @Query("period") period = "current_month",
    @Res() response: Response,
  ) {
    this.guard(key);
    const rows = await this.db.contribution.findMany({
      where: {
        OR: [
          { type: { not: "IDEA" } },
          { type: "IDEA", ideaStatus: "APPROVED" },
        ],
        occurredAt: periodRange(period),
        member: { isActive: true },
      },
      include: { member: true },
    });
    const grouped = new Map<string, any>();
    for (const row of rows) {
      const current = grouped.get(row.memberId) || {
        member: row.member,
        points: 0,
        mergedPrs: 0,
        merges: 0,
        reviews: 0,
        comments: 0,
        commits: 0,
        issues: 0,
        ideas: 0,
      };
      current.points += row.totalPoints;
      current.mergedPrs += row.type === "MERGED_PR" ? 1 : 0;
      current.merges += row.type === "PR_MERGED_BY" ? 1 : 0;
      current.reviews += row.type === "PR_REVIEW" ? 1 : 0;
      current.comments +=
        row.type === "PR_REVIEW_COMMENT" || row.type === "ISSUE_COMMENT"
          ? 1
          : 0;
      current.commits += row.type === "DIRECT_COMMIT" ? 1 : 0;
      current.issues +=
        row.type === "ISSUE_OPENED" || row.type === "ISSUE_CLOSED" ? 1 : 0;
      current.ideas += row.type === "IDEA" ? 1 : 0;
      grouped.set(row.memberId, current);
    }
    const total = [...grouped.values()].reduce(
      (sum, row) => sum + row.points,
      0,
    );
    const pct = (points: number) =>
      total <= 0 ? 0 : Number(((points / total) * 100).toFixed(2));
    const output = [
      "member,githubUsername,meritPoints,percentage,mergedPrs,merges,reviews,comments,commits,issues,ideas",
      ...[...grouped.values()].map((x) =>
        [
          x.member.name,
          x.member.githubUsername,
          x.points.toFixed(2),
          pct(x.points).toFixed(2),
          x.mergedPrs,
          x.merges,
          x.reviews,
          x.comments,
          x.commits,
          x.issues,
          x.ideas,
        ]
          .map((v) => `"${String(v).replaceAll('"', '""')}"`)
          .join(","),
      ),
    ].join("\n");
    return response
      .header("Content-Type", "text/csv")
      .attachment(`meritflow-${period}.csv`)
      .send(output);
  }
}
