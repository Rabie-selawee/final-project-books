import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminAuthService, AdminRoleRequiredError, isLoginRejected } from '../../core/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css'
})
export class AdminLoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AdminAuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly form = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  loading = false;
  errorMessage = '';
  infoMessage = '';

  fillDemoCredentials(): void {
    this.form.setValue({ username: 'adminesraa', password: 'esraa123' });
    this.form.markAsPristine();
    this.errorMessage = '';
    this.infoMessage = 'تمت تعبئة بيانات الدخول التجريبية.';
  }

  submit(): void {
    if (this.loading) return;
    this.form.markAllAsTouched();
    this.errorMessage = '';
    this.infoMessage = '';
    if (this.form.invalid) return;

    this.loading = true;
    const { username, password } = this.form.getRawValue();
    this.auth.login(username.trim(), password).pipe(
      finalize(() => {
        this.loading = false;
        this.changeDetector.detectChanges();
      })
    ).subscribe({
      next: () => {
        this.changeDetector.detectChanges();
        const requestedPath = this.route.snapshot.queryParamMap.get('returnUrl');
        const isAdminDestination = requestedPath === '/admin'
          || Boolean(requestedPath?.startsWith('/admin/') && requestedPath !== '/admin/login' && !requestedPath.startsWith('//'));
        const destination = isAdminDestination ? requestedPath! : '/admin';
        void this.router.navigateByUrl(destination, { state: { loginSuccess: true } });
      },
      error: error => {
        if (error instanceof AdminRoleRequiredError) {
          this.errorMessage = 'هذا الحساب لا يملك صلاحية الإدارة.';
        } else if (isLoginRejected(error)) {
          this.errorMessage = 'اسم المستخدم أو كلمة المرور غير صحيحة.';
        } else if (error?.status === 0 || error?.name === 'TimeoutError') {
          this.errorMessage = 'تعذّر الاتصال بالخادم. تأكد من تشغيل الـAPI ثم حاول مجددًا.';
        } else {
          this.errorMessage = 'تعذّر تسجيل الدخول الآن. حاول مرة أخرى.';
        }
        this.changeDetector.detectChanges();
      }
    });
  }
}
