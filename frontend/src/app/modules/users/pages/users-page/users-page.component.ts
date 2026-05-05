import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, Sort } from '@angular/material/sort';

import { User, UserFilters } from 'src/app/core/models/user';
import { UsersService } from 'src/app/core/services/users.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { UserFormDialogComponent } from '../../components/user-form-dialog/user-form-dialog.component';

@Component({
  selector: 'app-users-page',
  templateUrl: './users-page.component.html',
  styleUrls: ['./users-page.component.css']
})
export class UsersPageComponent implements OnInit {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  displayedColumns = ['name', 'email', 'role', 'isEmailVerified', 'actions'];
  users: User[] = [];
  availableNames: string[] = [];
  loading = false;
  salesTodayAmount = 0;
  salesTodayOrders = 0;
  salesTodayItems = 0;
  totalResults = 0;
  pageSize = 10;
  pageIndex = 0;
  activeSort = 'name';
  activeDirection: 'asc' | 'desc' = 'asc';
  private loadingTimerStartedAt = 0;
  private readonly minimumSkeletonMs = 450;

  filterForm = this.fb.group({
    name: [''],
    role: ['']
  });

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.filterForm.controls.name.valueChanges.subscribe(() => this.resetAndReload());
    this.filterForm.controls.role.valueChanges.subscribe(() => this.resetAndReload());

    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.loadingTimerStartedAt = Date.now();
    this.loadSalesTodayStats();

    this.usersService.getUsers(this.buildFilters()).subscribe({
      next: (response) => {
        this.finishLoading(() => {
          this.users = response.results;
          this.availableNames = [...new Set(response.results.map((user) => user.name))].sort((left, right) => left.localeCompare(right));
          this.totalResults = response.totalResults;
        });
      },
      error: (error: HttpErrorResponse) => {
        this.finishLoading(() => {
          this.users = [];
          this.availableNames = [];
          this.totalResults = 0;
          this.snackBar.open(error?.error?.message || 'No se pudo cargar la lista de usuarios', 'Cerrar', {
            duration: 4000
          });
        });
      },
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadUsers();
  }

  onSortChange(event: Sort): void {
    this.activeSort = event.active || 'name';
    this.activeDirection = (event.direction || 'asc') as 'asc' | 'desc';
    this.resetAndReload();
  }

  openCreateDialog(): void {
    this.dialog.open(UserFormDialogComponent, {
      width: '560px',
      data: { mode: 'create' }
    }).afterClosed().subscribe((saved) => {
      if (saved) {
        this.loadUsers();
      }
    });
  }

  openEditDialog(user: User): void {
    this.dialog.open(UserFormDialogComponent, {
      width: '560px',
      data: { mode: 'edit', user }
    }).afterClosed().subscribe((saved) => {
      if (saved) {
        this.loadUsers();
      }
    });
  }

  confirmDelete(user: User): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Eliminar usuario',
        message: `Estas seguro que deseas eliminar a ${user.name}?`
      }
    }).afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.usersService.deleteUser(user.id).subscribe({
        next: () => {
          this.snackBar.open('Usuario eliminado correctamente', 'Cerrar', { duration: 3000 });

          if (this.users.length === 1 && this.pageIndex > 0) {
            this.pageIndex -= 1;
          }

          this.loadUsers();
        },
        error: (error: HttpErrorResponse) => {
          this.snackBar.open(error?.error?.message || 'No se pudo eliminar el usuario', 'Cerrar', {
            duration: 4000
          });
        }
      });
    });
  }

  private resetAndReload(): void {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.firstPage();
    }
    this.loadUsers();
  }

  private buildFilters(): UserFilters {
    const { name, role } = this.filterForm.getRawValue();

    return {
      page: this.pageIndex + 1,
      limit: this.pageSize,
      sortBy: `${this.activeSort}:${this.activeDirection}`,
      name: name || '',
      role: (role || '') as User['role'] | ''
    };
  }

  private finishLoading(callback: () => void): void {
    const elapsed = Date.now() - this.loadingTimerStartedAt;
    const pendingMs = Math.max(this.minimumSkeletonMs - elapsed, 0);

    setTimeout(() => {
      callback();
      this.loading = false;
    }, pendingMs);
  }

  private loadSalesTodayStats(): void {
    this.usersService.getUsers({
      page: 1,
      limit: 500,
      sortBy: 'name:asc',
      role: 'user'
    }).subscribe({
      next: (response) => {
        const today = new Date();
        const todayPurchases = response.results
          .flatMap((user) => user.purchaseHistory || [])
          .filter((purchase) => {
            const purchaseDate = new Date(purchase.purchasedAt);

            return purchaseDate.getFullYear() === today.getFullYear()
              && purchaseDate.getMonth() === today.getMonth()
              && purchaseDate.getDate() === today.getDate();
          });

        this.salesTodayOrders = todayPurchases.length;
        this.salesTodayAmount = todayPurchases.reduce((total, purchase) => total + purchase.totalAmount, 0);
        this.salesTodayItems = todayPurchases.reduce(
          (total, purchase) => total + purchase.items.reduce((itemsTotal, item) => itemsTotal + item.quantity, 0),
          0
        );
      },
      error: () => {
        this.salesTodayOrders = 0;
        this.salesTodayAmount = 0;
        this.salesTodayItems = 0;
      }
    });
  }
}
