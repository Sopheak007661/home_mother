<?php

namespace Database\Seeders;

use App\Models\Province;
use Illuminate\Database\Seeder;

class ProvinceSeeder extends Seeder
{
    /**
     * Seed all 25 Cambodian provinces (idempotent).
     */
    public function run(): void
    {
        $provinces = [
            ['name_km' => 'ភ្នំពេញ', 'name_en' => 'Phnom Penh'],
            ['name_km' => 'កណ្តាល', 'name_en' => 'Kandal'],
            ['name_km' => 'កំពង់ចាម', 'name_en' => 'Kampong Cham'],
            ['name_km' => 'ត្បូងឃ្មុំ', 'name_en' => 'Tbong Khmum'],
            ['name_km' => 'កំពង់ឆ្នាំង', 'name_en' => 'Kampong Chhnang'],
            ['name_km' => 'កំពង់ស្ពឺ', 'name_en' => 'Kampong Speu'],
            ['name_km' => 'កំពង់ធំ', 'name_en' => 'Kampong Thom'],
            ['name_km' => 'កំពត', 'name_en' => 'Kampot'],
            ['name_km' => 'កែប', 'name_en' => 'Kep'],
            ['name_km' => 'កោះកុង', 'name_en' => 'Koh Kong'],
            ['name_km' => 'ក្រចេះ', 'name_en' => 'Kratie'],
            ['name_km' => 'មណ្ឌលគិរី', 'name_en' => 'Mondulkiri'],
            ['name_km' => 'បន្ទាយមានជ័យ', 'name_en' => 'Banteay Meanchey'],
            ['name_km' => 'បាត់ដំបង', 'name_en' => 'Battambang'],
            ['name_km' => 'ប៉ៃលិន', 'name_en' => 'Pailin'],
            ['name_km' => 'ព្រះវិហារ', 'name_en' => 'Preah Vihear'],
            ['name_km' => 'ព្រៃវែង', 'name_en' => 'Prey Veng'],
            ['name_km' => 'ពោធិ៍សាត់', 'name_en' => 'Pursat'],
            ['name_km' => 'រតនគិរី', 'name_en' => 'Ratanakiri'],
            ['name_km' => 'សៀមរាប', 'name_en' => 'Siem Reap'],
            ['name_km' => 'ព្រះសីហនុ', 'name_en' => 'Preah Sihanouk'],
            ['name_km' => 'ស្ទឹងត្រែង', 'name_en' => 'Stung Treng'],
            ['name_km' => 'ស្វាយរៀង', 'name_en' => 'Svay Rieng'],
            ['name_km' => 'តាកែវ', 'name_en' => 'Takeo'],
            ['name_km' => 'ឧត្តរមានជ័យ', 'name_en' => 'Oddar Meanchey'],
        ];

        foreach ($provinces as $province) {
            Province::query()->updateOrCreate(
                ['name_en' => $province['name_en']],
                ['name_km' => $province['name_km']]
            );
        }
    }
}
