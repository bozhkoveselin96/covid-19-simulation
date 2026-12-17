<?php

declare(strict_types=1);

use App\Http\Kernel;
use App\Http\Request;

require dirname(__DIR__) . '/vendor/autoload.php';

new Kernel()->handle(Request::fromGlobals())->send();
