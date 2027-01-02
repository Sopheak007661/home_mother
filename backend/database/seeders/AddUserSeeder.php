<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class AddUserSeeder extends Seeder
{
    public function run(): void
    {
        $rawEmail = getenv('SEED_USER_EMAIL');
        $email = strtolower(trim((string) ($rawEmail !== false ? $rawEmail : env('SEED_USER_EMAIL', ''))));
        $rawPassword = getenv('SEED_USER_PASSWORD');
        $password = (string) ($rawPassword !== false ? $rawPassword : env('SEED_USER_PASSWORD', ''));

        if ($email === '' || $password === '') {
            throw new RuntimeException('Set SEED_USER_EMAIL and SEED_USER_PASSWORD first.');
        }

        if (DB::table('users')->where('email', $email)->exists()) {
            $this->command?->info('User already exists, nothing changed.');

            return;
        }

        DB::table('users')->insert([
            'name' => 'Phy Sopheak',
            'email' => $email,
            'password' => Hash::make($password),
            'role' => User::ROLE_ADMIN,
            'email_verified_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->command?->info('User added.');
    }
}
